package org.tienda.apicampo.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.tienda.apicampo.domain.dto.RegisterDto;
import org.tienda.apicampo.domain.dto.UserDto;
import org.tienda.apicampo.domain.entities.Role;
import org.tienda.apicampo.domain.entities.TokenType;
import org.tienda.apicampo.domain.entities.User;
import org.tienda.apicampo.domain.entities.UserToken;
import org.tienda.apicampo.domain.exceptions.InvalidTokenException;
import org.tienda.apicampo.domain.exceptions.NonExistentUserException;
import org.tienda.apicampo.domain.exceptions.RequiredFieldException;
import org.tienda.apicampo.domain.exceptions.UserAlreadyExistsException;
import org.tienda.apicampo.repository.UserRepository;
import org.tienda.apicampo.repository.UserTokenRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;

@Service
@Transactional
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository repository;
    private final UserTokenRepository tokenRepository;
    private final EmailService emailService;
    public UserService(UserRepository repository, PasswordEncoder pass, UserTokenRepository tokenRepository, EmailService emailService) {
        this.repository = repository;
        this.passwordEncoder = pass;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;

    }
    @Transactional
    public UserDto register(RegisterDto dto) {
        if (dto.getUsername() == null || dto.getUsername().isBlank())
            throw new RequiredFieldException("Username required");
        if (dto.getEmail() == null || !dto.getEmail().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))
            throw new RequiredFieldException("Email inválido");
        if (dto.getPassword() == null || dto.getPassword().length() < 8)
            throw new RequiredFieldException("La contraseña debe tener al menos 8 caracteres");
        if (this.repository.existsByUsername(dto.getUsername()))
            throw new UserAlreadyExistsException(dto.getUsername());
        if (this.repository.existsByEmail(dto.getEmail().toLowerCase()))
            throw new UserAlreadyExistsException(dto.getEmail());

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail().toLowerCase());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(Role.ESPECTADOR);
        user.setEmailVerified(false);
        user = this.repository.save(user);

        String token = createToken(user, TokenType.EMAIL_VERIFICATION, Duration.ofHours(24));
        emailService.sendVerification(user.getEmail(), user.getUsername(), token);
        return new UserDto(user);
    }

    @Transactional
    public void verifyEmail(String rawToken) {
        UserToken t = consumeToken(rawToken, TokenType.EMAIL_VERIFICATION);
        t.getUser().setEmailVerified(true);
        tokenRepository.delete(t);
    }

    @Transactional
    public void resendVerification(String email) {
        this.repository.findByEmail(email.toLowerCase())
                .filter(u -> !u.isEmailVerified())
                .ifPresent(u -> {
                    String token = createToken(u, TokenType.EMAIL_VERIFICATION, Duration.ofHours(24));
                    emailService.sendVerification(u.getEmail(), u.getUsername(), token);
                });
    }

    @Transactional
    public void forgotPassword(String email) {
        this.repository.findByEmail(email.toLowerCase())
                .filter(User::isEmailVerified)
                .ifPresent(u -> {
                    String token = createToken(u, TokenType.PASSWORD_RESET, Duration.ofMinutes(30));
                    emailService.sendPasswordReset(u.getEmail(), u.getUsername(), token);
                });
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        if (newPassword == null || newPassword.length() < 8)
            throw new RequiredFieldException("La contraseña debe tener al menos 8 caracteres");
        UserToken t = consumeToken(rawToken, TokenType.PASSWORD_RESET);
        User user = t.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        tokenRepository.deleteByUserAndType(user, TokenType.PASSWORD_RESET);
    }

    // ---------- helpers ----------
    private String createToken(User user, TokenType type, Duration ttl) {
        tokenRepository.deleteByUserAndType(user, type);   // invalida los anteriores
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        UserToken t = new UserToken();
        t.setTokenHash(sha256(raw));
        t.setUser(user);
        t.setType(type);
        t.setExpiresAt(LocalDateTime.now().plus(ttl));
        tokenRepository.save(t);
        return raw;
    }

    private UserToken consumeToken(String raw, TokenType type) {
        if (raw == null || raw.isBlank()) throw new InvalidTokenException();
        UserToken t = tokenRepository.findByTokenHashAndType(sha256(raw), type)
                .orElseThrow(InvalidTokenException::new);
        if (t.getExpiresAt().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(t);
            throw new InvalidTokenException();
        }
        return t;
    }

    private static String sha256(String s) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    @Transactional
    public UserDto findByUserName(String userName){
        return new UserDto(this.repository.findByUsername(userName).orElseThrow(()-> new NonExistentUserException(userName)));
    }
    @Transactional
    public UserDto changeRole(String userName,String role){
        User user = this.repository.findByUsername(userName).orElseThrow(()-> new NonExistentUserException(userName));
        try {
            Role newRole = Role.valueOf(role.toUpperCase());
            user.setRole(newRole);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new RequiredFieldException(role);
        }
        return new UserDto(this.repository.save(user));
    }
    @Transactional()
    public List<UserDto> getAllUser() {
        return this.repository.findAll().stream().map(UserDto::new).toList();
    }
}
