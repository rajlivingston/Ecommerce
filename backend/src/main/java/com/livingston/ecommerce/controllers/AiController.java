package com.livingston.ecommerce.controllers;

import com.livingston.ecommerce.dtos.ApiResponse;
import com.livingston.ecommerce.dtos.AiDTO;
import com.livingston.ecommerce.services.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<AiDTO.ChatResponse>> chat(
            @RequestBody AiDTO.ChatRequest request,
            Principal principal) {
        try {
            String email = principal != null ? principal.getName() : null;
            String responseText = aiService.getAiResponse(email, request.getMessage(), request.getHistory());
            return ResponseEntity.ok(ApiResponse.success(new AiDTO.ChatResponse(responseText)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
