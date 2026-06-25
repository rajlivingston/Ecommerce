package com.livingston.ecommerce.dtos;

import java.util.List;

public class AiDTO {

    public static class ChatRequest {
        private String message;
        private List<ChatMessage> history;

        public ChatRequest() {}

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        
        public List<ChatMessage> getHistory() { return history; }
        public void setHistory(List<ChatMessage> history) { this.history = history; }
    }

    public static class ChatMessage {
        private String role; // "user" or "model"
        private String message;

        public ChatMessage() {}
        public ChatMessage(String role, String message) {
            this.role = role;
            this.message = message;
        }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class ChatResponse {
        private String response;

        public ChatResponse() {}
        public ChatResponse(String response) {
            this.response = response;
        }

        public String getResponse() { return response; }
        public void setResponse(String response) { this.response = response; }
    }
}
