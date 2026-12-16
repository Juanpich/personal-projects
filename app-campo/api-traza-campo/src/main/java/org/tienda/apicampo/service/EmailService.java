package org.tienda.apicampo.service;

import lombok.RequiredArgsConstructor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;



@Service
@RequiredArgsConstructor
public class EmailService {
    private static final Logger log = (Logger) LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String from;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendVerification(String to, String username, String token) {
        String link = frontendUrl + "/verify-email?token=" + token;
        send(to, "Confirmá tu cuenta",
                "Hola " + username + ",\n\nConfirmá tu cuenta ingresando a este link (vence en 24 horas):\n"
                        + link + "\n\nSi no fuiste vos, ignorá este mensaje.");
    }

    @Async
    public void sendPasswordReset(String to, String username, String token) {
        String link = frontendUrl + "/reset-password?token=" + token;
        send(to, "Recuperación de contraseña",
                "Hola " + username + ",\n\nPara elegir una nueva contraseña ingresá a este link (vence en 30 minutos):\n"
                        + link + "\n\nSi no lo pediste vos, ignorá este mensaje.");
    }

    private void send(String to, String subject, String text) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(text);
            mailSender.send(msg);
        } catch (MailException e) {
            log.error("No se pudo enviar el mail a {}: {}", to, e.getMessage());
        }
    }
}