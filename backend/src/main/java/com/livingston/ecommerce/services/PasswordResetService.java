package com.livingston.ecommerce.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.livingston.ecommerce.repositories.UserRepository;
import com.livingston.ecommerce.entities.User;

import jakarta.mail.internet.MimeMessage;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);

    // In-memory store: email -> OtpEntry
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    private static final int OTP_EXPIRY_MINUTES = 10;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // ─── Inner record ───────────────────────────────────────────────────────────

    private static class OtpEntry {
        final String otp;
        final LocalDateTime expiresAt;
        boolean verified = false;

        OtpEntry(String otp) {
            this.otp = otp;
            this.expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);
        }

        boolean isExpired() {
            return LocalDateTime.now().isAfter(expiresAt);
        }
    }

    // ─── Public Methods ──────────────────────────────────────────────────────────

    /**
     * Generates a 6-digit OTP and emails it to the user.
     * Silently succeeds even if the email is not registered (security best practice).
     */
    public void sendOtp(String email) {
        if (!userRepository.existsByEmail(email)) {
            // Don't reveal whether the email exists
            return;
        }

        String otp = generateOtp();
        otpStore.put(email.toLowerCase(), new OtpEntry(otp));

        try {
            sendOtpEmail(email, otp);
        } catch (Exception e) {
            otpStore.remove(email.toLowerCase());
            log.error("[OTP] Failed to send email to {}: {} — {}", email, e.getClass().getSimpleName(), e.getMessage(), e);
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage());
        }
    }

    /**
     * Verifies the OTP without consuming it (so the user can still reset password).
     */
    public void verifyOtp(String email, String otp) {
        OtpEntry entry = getValidEntry(email, otp);
        entry.verified = true;
    }

    /**
     * Resets the user's password after verifying the OTP.
     */
    public void resetPassword(String email, String otp, String newPassword) {
        OtpEntry entry = getValidEntry(email, otp);
        if (!entry.verified) {
            throw new RuntimeException("OTP has not been verified.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Invalidate OTP after successful reset
        otpStore.remove(email.toLowerCase());
    }

    // ─── Private Helpers ─────────────────────────────────────────────────────────

    private OtpEntry getValidEntry(String email, String otp) {
        OtpEntry entry = otpStore.get(email.toLowerCase());
        if (entry == null) {
            throw new RuntimeException("No OTP found. Please request a new one.");
        }
        if (entry.isExpired()) {
            otpStore.remove(email.toLowerCase());
            throw new RuntimeException("OTP has expired. Please request a new one.");
        }
        if (!entry.otp.equals(otp)) {
            throw new RuntimeException("Invalid OTP. Please check and try again.");
        }
        return entry;
    }

    private String generateOtp() {
        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }

    private void sendOtpEmail(String toEmail, String otp) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("ShopVibe – Your Password Reset OTP");

        String htmlBody = """
                <!DOCTYPE html>
                <html>
                  <head>
                    <meta charset="UTF-8"/>
                    <style>
                      body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f0f1a; margin: 0; padding: 20px; }
                      .container { max-width: 480px; margin: 0 auto; background: #1a1a2e; border-radius: 16px; overflow: hidden; }
                      .header { background: linear-gradient(135deg, #7c3aed, #4f46e5); padding: 32px; text-align: center; }
                      .header h1 { color: #fff; margin: 0; font-size: 28px; letter-spacing: -0.5px; }
                      .header p  { color: rgba(255,255,255,0.8); margin: 4px 0 0; font-size: 14px; }
                      .body { padding: 32px; }
                      .body p  { color: #a0a0b8; font-size: 15px; line-height: 1.6; margin: 0 0 24px; }
                      .otp-box { background: #0f0f1a; border: 2px solid #7c3aed; border-radius: 12px;
                                 text-align: center; padding: 24px; margin: 0 0 24px; }
                      .otp-code { font-size: 42px; font-weight: 700; letter-spacing: 12px;
                                  color: #a78bfa; font-family: monospace; }
                      .expire { color: #6b6b8a; font-size: 13px; margin: 0; }
                      .footer { background: #0f0f1a; padding: 20px 32px; text-align: center; }
                      .footer p { color: #4a4a6a; font-size: 12px; margin: 0; }
                    </style>
                  </head>
                  <body>
                    <div class="container">
                      <div class="header">
                        <h1>⚡ ShopVibe</h1>
                        <p>Password Reset Request</p>
                      </div>
                      <div class="body">
                        <p>We received a request to reset your ShopVibe account password. Use the OTP below to proceed. <strong style="color:#fff;">Do not share this code with anyone.</strong></p>
                        <div class="otp-box">
                          <div class="otp-code">%s</div>
                        </div>
                        <p class="expire">⏱ This OTP expires in <strong style="color:#a78bfa;">10 minutes</strong>. If you didn't request this, you can safely ignore this email.</p>
                      </div>
                      <div class="footer">
                        <p>© 2025 ShopVibe · All rights reserved</p>
                      </div>
                    </div>
                  </body>
                </html>
                """.formatted(otp);

        helper.setText(htmlBody, true);
        mailSender.send(message);
    }
}
