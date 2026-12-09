package org.tienda.apicampo.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.tienda.apicampo.domain.dto.RegisterDto;
import org.tienda.apicampo.domain.dto.UserDto;
import org.tienda.apicampo.service.UserService;

@RequestMapping("/users")
@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserService service;

    @PostMapping("")
    public ResponseEntity<UserDto> register(@RequestBody RegisterDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.register(dto));
    }
    @PutMapping("/changeRole")
    public ResponseEntity<?> changeRole(@RequestBody UserDto dto) {
        return ResponseEntity.status(HttpStatus.OK).body(this.service.changeRole(dto.getUsername(), dto.getRole().toString()));
    }
    @GetMapping("")
    public ResponseEntity<?> getAllUser() {
        return ResponseEntity.status(HttpStatus.OK).body(this.service.getAllUser());
    }
    public record EmailRequestDto(String email) {}
    public record VerifyEmailDto(String token) {}
    public record ResetPasswordDto(String token, String newPassword) {}

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyEmailDto dto) {
        service.verifyEmail(dto.token());
        return ResponseEntity.ok("EMAIL_VERIFIED");
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resend(@RequestBody EmailRequestDto dto) {
        service.resendVerification(dto.email());
        return ResponseEntity.ok("Si el email existe, te enviamos un nuevo link");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgot(@RequestBody EmailRequestDto dto) {
        service.forgotPassword(dto.email());
        return ResponseEntity.ok("Si el email existe, te enviamos un link");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> reset(@RequestBody ResetPasswordDto dto) {
        service.resetPassword(dto.token(), dto.newPassword());
        return ResponseEntity.ok("PASSWORD_UPDATED");
    }
}
