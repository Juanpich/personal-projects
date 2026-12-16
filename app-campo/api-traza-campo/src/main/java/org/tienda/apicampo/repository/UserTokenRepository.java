package org.tienda.apicampo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.tienda.apicampo.domain.entities.TokenType;
import org.tienda.apicampo.domain.entities.User;
import org.tienda.apicampo.domain.entities.UserToken;

import java.util.Optional;

public interface UserTokenRepository extends JpaRepository<UserToken, Long> {
    Optional<UserToken> findByTokenHashAndType(String tokenHash, TokenType type);
    void deleteByUser(User user);
    void deleteByUserAndType(User user, TokenType type);
}
