package com.livingston.ecommerce.services;

import com.livingston.ecommerce.dtos.CartDTO;
import com.livingston.ecommerce.entities.Cart;
import com.livingston.ecommerce.entities.CartItem;
import com.livingston.ecommerce.entities.Product;
import com.livingston.ecommerce.entities.User;
import com.livingston.ecommerce.repositories.CartRepository;
import com.livingston.ecommerce.repositories.ProductRepository;
import com.livingston.ecommerce.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    private Cart getOrCreateCart(User user) {
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    public CartDTO.CartResponse getCart(String email) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        return new CartDTO.CartResponse(cart);
    }

    @Transactional
    public CartDTO.CartResponse addToCart(String email, CartDTO.AddItemRequest request) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found: " + request.getProductId()));

        if (!product.isActive()) throw new RuntimeException("Product is not available");
        if (product.getStockQuantity() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock. Available: " + product.getStockQuantity());
        }

        // Check if product already in cart
        Optional<CartItem> existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(request.getProductId()))
                .findFirst();

        if (existing.isPresent()) {
            CartItem item = existing.get();
            int newQty = item.getQuantity() + request.getQuantity();
            if (product.getStockQuantity() < newQty) {
                throw new RuntimeException("Insufficient stock. Available: " + product.getStockQuantity());
            }
            item.setQuantity(newQty);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setQuantity(request.getQuantity());
            cart.getItems().add(item);
        }

        cartRepository.save(cart);
        return new CartDTO.CartResponse(cart);
    }

    @Transactional
    public CartDTO.CartResponse updateCartItem(String email, Long itemId, CartDTO.UpdateItemRequest request) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart item not found: " + itemId));

        Product product = item.getProduct();
        if (product.getStockQuantity() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock. Available: " + product.getStockQuantity());
        }

        item.setQuantity(request.getQuantity());
        cartRepository.save(cart);
        return new CartDTO.CartResponse(cart);
    }

    @Transactional
    public CartDTO.CartResponse removeFromCart(String email, Long itemId) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);

        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        cartRepository.save(cart);
        return new CartDTO.CartResponse(cart);
    }

    @Transactional
    public void clearCart(String email) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        cart.getItems().clear();
        cartRepository.save(cart);
    }
}
