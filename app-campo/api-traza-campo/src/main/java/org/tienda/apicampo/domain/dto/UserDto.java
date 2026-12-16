package org.tienda.apicampo.domain.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.tienda.apicampo.domain.entities.Role;
import org.tienda.apicampo.domain.entities.User;

@Data
@NoArgsConstructor
public class UserDto {
    private Long idUser;
    private String username;
    private String email;
    private boolean emailVerified;
    @JsonIgnore
    private String password;
    private Role role;

    public UserDto(User user) {
        this.idUser = user.getIdUser();
        this.username = user.getUsername();
        this.email = user.getEmail();
        this.emailVerified = user.isEmailVerified();
        this.role = user.getRole();
        this.password = user.getPassword();
    }

    public UserDto(String username, String password, Role role) {
        this.username = username;
        this.password = password;
        this.role = role;
    }
}

