package org.tienda.apicampo.security.jwt;


import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.tienda.apicampo.domain.dto.UserDto;
import org.tienda.apicampo.domain.entities.Role;


import java.util.Collection;
import java.util.List;

public class UserPrincipal implements UserDetails {

    private final String email;
    private final String password;
    private final Role role;

    private final boolean emailVerified;

    public UserPrincipal(UserDto user) {
        this.email = user.getUsername();
        this.password = user.getPassword();
        this.role = user.getRole();
        this.emailVerified = user.isEmailVerified();
    }
    @Override
    public boolean isEnabled() { return emailVerified; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(role.name()));
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }

}

