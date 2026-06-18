package com.livingston.ecommerce.dtos;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class OrderDTO {

    public static class PlaceOrderRequest {
        @NotBlank private String shippingAddress;
        @NotBlank private String paymentMethod;
        private String orderNote;

        public PlaceOrderRequest() {}
        public String getShippingAddress() { return shippingAddress; }
        public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getOrderNote() { return orderNote; }
        public void setOrderNote(String orderNote) { this.orderNote = orderNote; }
    }

    public static class OrderStatusUpdateRequest {
        @NotBlank private String status;

        public OrderStatusUpdateRequest() {}
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class OrderResponse {
        private Long id;
        private Long userId;
        private BigDecimal totalAmount;
        private String status;
        private String shippingAddress;
        private String paymentMethod;
        private String paymentStatus;
        private String orderNote;
        private LocalDateTime createdAt;
        private List<OrderItemResponse> items;

        public OrderResponse() {}
        public OrderResponse(com.livingston.ecommerce.entities.Order order) {
            this.id = order.getId();
            this.userId = order.getUser().getId();
            this.totalAmount = order.getTotalAmount();
            this.status = order.getStatus();
            this.shippingAddress = order.getShippingAddress();
            this.paymentMethod = order.getPaymentMethod();
            this.paymentStatus = order.getPaymentStatus();
            this.orderNote = order.getOrderNote();
            this.createdAt = order.getCreatedAt();
            this.items = order.getItems().stream().map(OrderItemResponse::new).collect(Collectors.toList());
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getTotalAmount() { return totalAmount; }
        public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getShippingAddress() { return shippingAddress; }
        public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getPaymentStatus() { return paymentStatus; }
        public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
        public String getOrderNote() { return orderNote; }
        public void setOrderNote(String orderNote) { this.orderNote = orderNote; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public List<OrderItemResponse> getItems() { return items; }
        public void setItems(List<OrderItemResponse> items) { this.items = items; }
    }

    public static class OrderItemResponse {
        private Long id;
        private Long productId;
        private String productName;
        private String productImageUrl;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;

        public OrderItemResponse() {}
        public OrderItemResponse(com.livingston.ecommerce.entities.OrderItem item) {
            this.id = item.getId();
            this.productId = item.getProduct().getId();
            this.productName = item.getProduct().getName();
            this.productImageUrl = item.getProduct().getImageUrl();
            this.quantity = item.getQuantity();
            this.unitPrice = item.getUnitPrice();
            this.subtotal = this.unitPrice.multiply(BigDecimal.valueOf(this.quantity));
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public String getProductImageUrl() { return productImageUrl; }
        public void setProductImageUrl(String productImageUrl) { this.productImageUrl = productImageUrl; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public BigDecimal getSubtotal() { return subtotal; }
        public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    }
}