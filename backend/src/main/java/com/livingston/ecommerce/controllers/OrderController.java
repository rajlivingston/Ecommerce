package com.livingston.ecommerce.controllers;

import com.livingston.ecommerce.dtos.ApiResponse;
import com.livingston.ecommerce.dtos.OrderDTO;
import com.livingston.ecommerce.services.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderDTO.OrderResponse>> placeOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody OrderDTO.PlaceOrderRequest request) {
        try {
            OrderDTO.OrderResponse response = orderService.placeOrder(userDetails.getUsername(), request);
            return ResponseEntity.ok(ApiResponse.success("Order placed successfully", response));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<OrderDTO.OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(ApiResponse.success(orderService.getMyOrders(userDetails.getUsername())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderDTO.OrderResponse>> getOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.success(orderService.getOrderById(userDetails.getUsername(), id)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderDTO.OrderResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getAllOrders(page, size)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderDTO.OrderResponse>> updateOrderStatus(
            @PathVariable Long id, @Valid @RequestBody OrderDTO.OrderStatusUpdateRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Status updated", orderService.updateOrderStatus(id, request)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderDTO.OrderResponse>> cancelOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", orderService.cancelOrder(userDetails.getUsername(), id)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{orderId}/items/{itemId}")
    public ResponseEntity<ApiResponse<OrderDTO.OrderResponse>> cancelOrderItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long orderId,
            @PathVariable Long itemId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Item removed from order successfully",
                    orderService.cancelOrderItem(userDetails.getUsername(), orderId, itemId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
