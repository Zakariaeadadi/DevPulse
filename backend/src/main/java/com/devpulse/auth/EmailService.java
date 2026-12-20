package com.devpulse.auth;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationEmail(String to, String token) {
        String verificationLink =
                "http://localhost:5173/verify-email?token=" + token;

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, "DevPulse");
            helper.setTo(to);
            helper.setSubject("Verify your DevPulse account");

            String htmlContent = """
                    <!DOCTYPE html>
                    <html>
                    <body style="margin:0; padding:30px;
                        background-color:#f4f6f9;
                        font-family:Arial,sans-serif;">

                      <div style="max-width:560px; margin:auto;
                          background:#ffffff; padding:35px;
                          border-radius:12px;">

                        <h2 style="color:#2563eb; margin-top:0;">
                          DevPulse
                        </h2>

                        <h1 style="color:#1e293b; font-size:24px;">
                          Verify your email address
                        </h1>

                        <p style="color:#475569; line-height:1.7;">
                          Welcome to DevPulse!
                        </p>

                        <p style="color:#475569; line-height:1.7;">
                          Thank you for creating an account.
                          Please verify your email address to
                          activate your account.
                        </p>

                        <div style="text-align:center; margin:35px 0;">
                          <a href="%s"
                             style="background:#2563eb;
                             color:#ffffff;
                             padding:14px 28px;
                             text-decoration:none;
                             border-radius:8px;
                             font-weight:bold;
                             display:inline-block;">
                            Verify my email
                          </a>
                        </div>

                        <p style="color:#64748b; font-size:13px;
                            line-height:1.6;">
                          This link expires after 24 hours.
                          If you did not create this account,
                          you can ignore this email.
                        </p>

                        <hr style="border:none;
                            border-top:1px solid #e2e8f0;
                            margin:30px 0;">

                        <p style="color:#94a3b8; font-size:12px;
                            text-align:center;">
                          © 2026 DevPulse. All rights reserved.
                        </p>

                      </div>
                    </body>
                    </html>
                    """.formatted(verificationLink);

            String plainText = """
                    Welcome to DevPulse!

                    Please verify your email address using this link:
                    %s

                    This link expires after 24 hours.
                    """.formatted(verificationLink);

            helper.setText(plainText, htmlContent);

            mailSender.send(message);

        }
        catch (MessagingException | UnsupportedEncodingException | MailException e) {
            e.printStackTrace();
            throw new RuntimeException("Email sending failed: " + e.getMessage(), e);
        }
    }


    public void sendPasswordResetEmail(String to, String token) {

        String resetLink = "http://localhost:5173/reset-password?token=" + token;

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, "DevPulse");
            helper.setTo(to);
            helper.setSubject("Reset your DevPulse password");

            String htmlContent = """
                <!DOCTYPE html>
                <html>
                <body style="margin:0; padding:30px;
                    background-color:#f4f6f9;
                    font-family:Arial,sans-serif;">

                  <div style="max-width:560px; margin:auto;
                      background:#ffffff; padding:35px;
                      border-radius:12px;">

                    <h2 style="color:#2563eb; margin-top:0;">
                      DevPulse
                    </h2>

                    <h1 style="color:#1e293b; font-size:24px;">
                      Reset your password
                    </h1>

                    <p style="color:#475569; line-height:1.7;">
                      We received a request to reset your password.
                    </p>

                    <p style="color:#475569; line-height:1.7;">
                      Click the button below to choose a new password.
                    </p>

                    <div style="text-align:center; margin:35px 0;">
                      <a href="%s"
                         style="background:#2563eb;
                         color:#ffffff;
                         padding:14px 28px;
                         text-decoration:none;
                         border-radius:8px;
                         font-weight:bold;
                         display:inline-block;">
                        Reset my password
                      </a>
                    </div>

                    <p style="color:#64748b; font-size:13px;
                        line-height:1.6;">
                      This link expires after 15 minutes.
                      If you did not request a password reset,
                      you can ignore this email.
                    </p>

                    <hr style="border:none;
                        border-top:1px solid #e2e8f0;
                        margin:30px 0;">

                    <p style="color:#94a3b8; font-size:12px;
                        text-align:center;">
                      © 2026 DevPulse. All rights reserved.
                    </p>

                  </div>
                </body>
                </html>
                """.formatted(resetLink);

            String plainText = """
                We received a request to reset your DevPulse password.

                Use this link to choose a new password:
                %s

                This link expires after 15 minutes.
                """.formatted(resetLink);

            helper.setText(plainText, htmlContent);

            mailSender.send(message);

        } catch (MessagingException | UnsupportedEncodingException | MailException e) {
            e.printStackTrace();
            throw new RuntimeException("Password reset email sending failed: " + e.getMessage(), e);
        }
    }

}
//hjwd fmkl yfvo tivu