package com.livingston.ecommerce.controllers;

import com.livingston.ecommerce.dtos.ApiResponse;
import com.livingston.ecommerce.dtos.CartDTO;
import com.livingston.ecommerce.services.CartService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartDTO.CartResponse>> getCart(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(ApiResponse.success(cartService.getCart(userDetails.getUsername())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDTO.CartResponse>> addToCart(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CartDTO.AddItemRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Item added to cart",
                    cartService.addToCart(userDetails.getUsername(), request)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDTO.CartResponse>> updateItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long itemId,
            @Valid @RequestBody CartDTO.UpdateItemRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Cart updated",
                    cartService.updateCartItem(userDetails.getUsername(), itemId, request)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDTO.CartResponse>> removeItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long itemId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Item removed",
                    cartService.removeFromCart(userDetails.getUsername(), itemId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            cartService.clearCart(userDetails.getUsername());
            return ResponseEntity.ok(ApiResponse.success("Cart cleared", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
