package com.livingston.ecommerce.services;

import com.livingston.ecommerce.dtos.AiDTO;
import com.livingston.ecommerce.entities.*;
import com.livingston.ecommerce.repositories.CartRepository;
import com.livingston.ecommerce.repositories.OrderRepository;
import com.livingston.ecommerce.repositories.ProductRepository;
import com.livingston.ecommerce.repositories.UserRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiService {
    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    // Groq API endpoint (OpenAI-compatible)
    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
    // Best free-tier model on Groq — fast and capable
    private static final String GROQ_MODEL = "llama-3.3-70b-versatile";

    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private CartRepository cartRepository;
    @Autowired private OrderRepository orderRepository;

    @Value("${groq.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    @PostConstruct
    public void init() {
        // Fallback to environment variable if property is not set
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("YOUR_GROQ_API_KEY_HERE")) {
            String envKey = System.getenv("GROQ_API_KEY");
            if (envKey != null && !envKey.trim().isEmpty()) {
                apiKey = envKey;
                logger.info("Groq API key loaded from system environment variable.");
            } else {
                apiKey = null;
                logger.warn("Groq API key not configured. AI Assistant will run in local fallback mode.");
            }
        } else {
            logger.info("Groq API key loaded from application properties.");
        }
    }

    public String getAiResponse(String userEmail, String userMessage, List<AiDTO.ChatMessage> history) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return getFallbackResponse(userEmail, userMessage);
        }

        try {
            // 1. Build system prompt with context
            String systemPrompt = buildSystemPrompt(userEmail);

            // 2. Build messages array (OpenAI format)
            List<Map<String, String>> messages = new ArrayList<>();

            // System message
            messages.add(Map.of("role", "system", "content", systemPrompt));

            // Conversation history (last 10 exchanges max to save tokens)
            if (history != null) {
                List<AiDTO.ChatMessage> trimmed = history.size() > 10
                        ? history.subList(history.size() - 10, history.size())
                        : history;
                for (AiDTO.ChatMessage msg : trimmed) {
                    String role = "model".equalsIgnoreCase(msg.getRole()) ? "assistant" : "user";
                    messages.add(Map.of("role", role, "content", msg.getMessage()));
                }
            }

            // Current user message
            messages.add(Map.of("role", "user", "content", userMessage));

            // 3. Build request payload
            Map<String, Object> payload = new HashMap<>();
            payload.put("model", GROQ_MODEL);
            payload.put("messages", messages);
            payload.put("temperature", 0.7);
            payload.put("max_tokens", 800);

            // 4. Set headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

            // 5. Call Groq API
            ResponseEntity<Map> response = restTemplate.postForEntity(GROQ_API_URL, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List choices = (List) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map choice = (Map) choices.get(0);
                    Map message = (Map) choice.get("message");
                    if (message != null) {
                        String content = (String) message.get("content");
                        if (content != null) return content;
                    }
                }
            }
            return "I received an empty response. Please try again.";

        } catch (Exception e) {
            logger.error("Error calling Groq API: {}", e.getMessage(), e);
            return "⚠️ Error connecting to the AI server: " + e.getMessage() + ". Please try again later.";
        }
    }

    // ─── System Prompt Builder ────────────────────────────────────────────────

    private String buildSystemPrompt(String userEmail) {
        StringBuilder sb = new StringBuilder();

        sb.append("You are 'Livi AI', the friendly and expert virtual shopping assistant for a premium dark-themed E-commerce store.\n");
        sb.append("Your job is to help customers discover products, check their cart, track orders, and answer store questions.\n");
        sb.append("Rules:\n");
        sb.append("- Be concise, warm, and professional. Use clean Markdown (bold, lists).\n");
        sb.append("- Only recommend products that appear in the catalog below.\n");
        sb.append("- If asked to add to cart or checkout, guide the user to do it on the website — you cannot perform those actions.\n\n");

        // Product catalog context (max 20, descriptions truncated)
        List<Product> products = productRepository.findAll().stream()
                .filter(Product::isActive)
                .limit(20)
                .collect(Collectors.toList());

        if (!products.isEmpty()) {
            sb.append("--- PRODUCT CATALOG ---\n");
            for (Product p : products) {
                String desc = p.getDescription() != null
                        ? p.getDescription().substring(0, Math.min(60, p.getDescription().length()))
                        : "";
                sb.append(String.format("• [%d] \"%s\" | %s | ₹%s | %s\n",
                        p.getId(), p.getName(), p.getCategory(), p.getPrice(), desc));
            }
            sb.append("-----------------------\n\n");
        } else {
            sb.append("Note: No products are currently in the catalog.\n\n");
        }

        // User-specific context if logged in
        if (userEmail != null && !userEmail.trim().isEmpty()) {
            Optional<User> userOpt = userRepository.findByEmail(userEmail);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                sb.append(String.format("--- CUSTOMER: %s %s ---\n", user.getFirstName(), user.getLastName()));

                // Cart
                Optional<Cart> cartOpt = cartRepository.findByUser(user);
                if (cartOpt.isPresent() && !cartOpt.get().getItems().isEmpty()) {
                    sb.append("Cart:\n");
                    for (CartItem item : cartOpt.get().getItems()) {
                        sb.append(String.format("  - %s x%d @ ₹%s\n",
                                item.getProduct().getName(), item.getQuantity(), item.getProduct().getPrice()));
                    }
                } else {
                    sb.append("Cart: Empty\n");
                }

                // Last 3 orders
                List<Order> orders = orderRepository.findByUserOrderByCreatedAtDesc(user);
                if (orders != null && !orders.isEmpty()) {
                    sb.append("Recent orders:\n");
                    orders.stream().limit(3).forEach(o -> {
                        String items = o.getItems().stream()
                                .map(i -> i.getProduct().getName() + " x" + i.getQuantity())
                                .collect(Collectors.joining(", "));
                        sb.append(String.format("  - Order #%d | %s | ₹%s | %s\n",
                                o.getId(), o.getStatus(), o.getTotalAmount(), items));
                    });
                } else {
                    sb.append("Recent orders: None\n");
                }
                sb.append("-----------------------\n");
            }
        } else {
            sb.append("Note: The user is a guest. Encourage them to log in to view cart and orders.\n");
        }

        return sb.toString();
    }

    // ─── Local Fallback (no API key) ─────────────────────────────────────────

    private String getFallbackResponse(String email, String message) {
        StringBuilder sb = new StringBuilder();
        sb.append("Hello! I am **Livi AI**, your shopping assistant.\n\n");
        sb.append("> 💡 **Setup Required**: Add your free Groq API key to `application.properties` as `groq.api.key=gsk_...`. Get one at [console.groq.com](https://console.groq.com). I am currently running in local demo mode.\n\n");

        String msg = message.toLowerCase();
        Optional<User> userOpt = (email != null && !email.trim().isEmpty())
                ? userRepository.findByEmail(email) : Optional.empty();

        if (msg.contains("cart") || msg.contains("basket")) {
            if (userOpt.isPresent()) {
                Optional<Cart> cartOpt = cartRepository.findByUser(userOpt.get());
                if (cartOpt.isPresent() && !cartOpt.get().getItems().isEmpty()) {
                    sb.append("**Your cart:**\n");
                    cartOpt.get().getItems().forEach(i ->
                            sb.append(String.format("- **%s** × %d — ₹%s\n",
                                    i.getProduct().getName(), i.getQuantity(), i.getProduct().getPrice())));
                } else {
                    sb.append("Your cart is **empty**. Browse our products and add something!");
                }
            } else {
                sb.append("Please **log in** to view your cart.");
            }

        } else if (msg.contains("order") || msg.contains("track")) {
            if (userOpt.isPresent()) {
                List<Order> orders = orderRepository.findByUserOrderByCreatedAtDesc(userOpt.get());
                if (orders != null && !orders.isEmpty()) {
                    sb.append("**Your recent orders:**\n\n");
                    orders.stream().limit(3).forEach(o -> {
                        sb.append(String.format("**Order #%d** — `%s` — ₹%s\n", o.getId(), o.getStatus(), o.getTotalAmount()));
                        o.getItems().forEach(i -> sb.append(String.format("  - %s × %d\n", i.getProduct().getName(), i.getQuantity())));
                        sb.append("\n");
                    });
                } else {
                    sb.append("You haven't placed any orders yet.");
                }
            } else {
                sb.append("Please **log in** to track your orders.");
            }

        } else if (msg.contains("product") || msg.contains("sell") || msg.contains("show") || msg.contains("recommend")) {
            List<Product> products = productRepository.findAll().stream().filter(Product::isActive).limit(4).collect(Collectors.toList());
            if (!products.isEmpty()) {
                sb.append("**Featured products:**\n\n");
                products.forEach(p -> sb.append(String.format("- **%s** — ₹%s (%s)\n", p.getName(), p.getPrice(), p.getCategory())));
                sb.append("\nVisit the **Products** page to see everything!");
            } else {
                sb.append("No products are currently available. Check back soon!");
            }

        } else {
            sb.append("I can help you with:\n");
            sb.append("- 🏷️ **Products** — *\"What do you sell?\"*\n");
            sb.append("- 🛒 **Cart** — *\"What's in my cart?\"*\n");
            sb.append("- 📦 **Orders** — *\"Where is my order?\"*\n");
        }

        return sb.toString();
    }
}
