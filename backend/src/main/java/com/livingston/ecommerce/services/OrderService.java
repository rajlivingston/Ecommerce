package com.livingston.ecommerce.services;

import com.livingston.ecommerce.dtos.OrderDTO;
import com.livingston.ecommerce.entities.*;
import com.livingston.ecommerce.repositories.CartRepository;
import com.livingston.ecommerce.repositories.OrderItemRepository;
import com.livingston.ecommerce.repositories.OrderRepository;
import com.livingston.ecommerce.repositories.ProductRepository;
import com.livingston.ecommerce.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;
    @Autowired private CartRepository cartRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    @Transactional
    public OrderDTO.OrderResponse placeOrder(String email, OrderDTO.PlaceOrderRequest request) {
        User user = getUser(email);
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cannot place order with empty cart");
        }

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.getShippingAddress());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setOrderNote(request.getOrderNote());
        order.setStatus("PENDING");
        order.setPaymentStatus("PENDING");

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> items = new java.util.ArrayList<>();

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for: " + product.getName());
            }
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setQuantity(cartItem.getQuantity());
            oi.setUnitPrice(product.getPrice());
            
            BigDecimal subtotal = oi.getUnitPrice().multiply(BigDecimal.valueOf(oi.getQuantity()));
            items.add(oi);
            total = total.add(subtotal);

            // Deduct stock
            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);
        }

        order.setItems(items);
        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);

        // Clear cart
        cart.getItems().clear();
        cartRepository.save(cart);

        return new OrderDTO.OrderResponse(saved);
    }

    public List<OrderDTO.OrderResponse> getMyOrders(String email) {
        User user = getUser(email);
        return orderRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().map(OrderDTO.OrderResponse::new).collect(Collectors.toList());
    }

    public OrderDTO.OrderResponse getOrderById(String email, Long orderId) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        return new OrderDTO.OrderResponse(order);
    }

    public Page<OrderDTO.OrderResponse> getAllOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return orderRepository.findAll(pageable).map(OrderDTO.OrderResponse::new);
    }

    @Transactional
    public OrderDTO.OrderResponse updateOrderStatus(Long orderId, OrderDTO.OrderStatusUpdateRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        order.setStatus(request.getStatus());
        return new OrderDTO.OrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderDTO.OrderResponse cancelOrder(String username, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        
        if (!order.getUser().getEmail().equals(username)) {
            throw new RuntimeException("You are not authorized to cancel this order.");
        }
        
        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            throw new RuntimeException("Only PENDING orders can be cancelled.");
        }
        
        // Restore stock
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
            productRepository.save(product);
        }
        
        order.setStatus("CANCELLED");
        return new OrderDTO.OrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderDTO.OrderResponse cancelOrderItem(String username, Long orderId, Long itemId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (!order.getUser().getEmail().equals(username)) {
            throw new RuntimeException("You are not authorized to modify this order.");
        }

        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            throw new RuntimeException("Items can only be removed from PENDING orders.");
        }

        OrderItem item = order.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Item not found in this order."));

        // Restore stock for this item
        Product product = item.getProduct();
        product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
        productRepository.save(product);

        // Remove item and recalculate total
        order.getItems().remove(item);
        orderItemRepository.delete(item);

        // If no items left, cancel the entire order
        if (order.getItems().isEmpty()) {
            order.setStatus("CANCELLED");
        } else {
            BigDecimal newTotal = order.getItems().stream()
                    .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            order.setTotalAmount(newTotal);
        }

        return new OrderDTO.OrderResponse(orderRepository.save(order));
    }
}
