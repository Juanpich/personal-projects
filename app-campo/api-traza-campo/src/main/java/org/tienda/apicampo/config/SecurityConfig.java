package org.tienda.apicampo.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.tienda.apicampo.security.jwt.JwtFilter;
import org.tienda.apicampo.security.jwt.TokenProvider;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final TokenProvider tokenProvider;

    public SecurityConfig( TokenProvider tokenProvider ) {
        this.tokenProvider = tokenProvider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.cors(Customizer.withDefaults()); //
        http.csrf(AbstractHttpConfigurer::disable);

        http.sessionManagement(s ->
                s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    response.getWriter().write("{\"error\":\"Unauthorized\",\"message\":\"Authentication required\"}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    response.getWriter().write("{\"error\":\"Forbidden\",\"message\":\"Access denied\"}");
                })
        );

        http.authorizeHttpRequests(authz -> authz
                // ===== PÚBLICO =====
                .requestMatchers(HttpMethod.POST, "/authenticate").permitAll()
                .requestMatchers(HttpMethod.POST, "/users").permitAll()
                .requestMatchers(HttpMethod.POST, "/users/verify-email").permitAll()
                .requestMatchers(HttpMethod.POST, "/users/resend-verification").permitAll()
                .requestMatchers(HttpMethod.POST, "/users/forgot-password").permitAll()
                .requestMatchers(HttpMethod.POST, "/users/reset-password").permitAll()

                // ===== USERS =====
                .requestMatchers(HttpMethod.GET,    "/users").hasAnyAuthority("ENCARGADO")
                .requestMatchers(HttpMethod.PUT,    "/users/changeRole").hasAnyAuthority("ENCARGADO")

                // ===== CATEGORY =====
                .requestMatchers(HttpMethod.GET,    "/category").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/category/{id}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.POST,   "/category").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.DELETE, "/category/{id}").hasAnyAuthority("ENCARGADO")

                // ===== LOTE =====
                .requestMatchers(HttpMethod.GET,    "/lote").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/lote/{id}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.POST,   "/lote").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.DELETE, "/lote/{id}").hasAnyAuthority("ENCARGADO")

                // ===== ANIMAL =====
                .requestMatchers(HttpMethod.GET,    "/animal").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/animal/caravan/{nro}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.POST,   "/animal").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.PUT,    "/animal/{id}").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.PUT,    "/animal/{id}/lote").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.DELETE, "/animal/{id}").hasAnyAuthority("ENCARGADO")

                // ===== OBSERVATION =====
                .requestMatchers(HttpMethod.GET,    "/observation").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/observation/{id}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/observation/animal/{id}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.POST,   "/observation").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.DELETE, "/observation/{id}").hasAnyAuthority("ENCARGADO")

                // ===== GROUP OBSERVATION =====
                .requestMatchers(HttpMethod.GET,    "/groupObservation").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/groupObservation/{id}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.GET,    "/groupObservation/animal/{caravan}").hasAnyAuthority("ESPECTADOR", "PEON", "ENCARGADO")
                .requestMatchers(HttpMethod.POST,   "/groupObservation").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.PUT,    "/groupObservation/{id}").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.PUT,    "/groupObservation/{id}/associate/caravan/{nro}").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.PUT,    "/groupObservation/{id}/disassociate/caravan/{nro}").hasAnyAuthority("ENCARGADO", "PEON")
                .requestMatchers(HttpMethod.DELETE, "/groupObservation/{id}").hasAnyAuthority("ENCARGADO")

                // ===== EL RESTO =====
                .anyRequest().denyAll()
        );
        /*http.authorizeHttpRequests(authz -> authz
                // Público
                .anyRequest().permitAll()
        );*/

        http.addFilterBefore(new JwtFilter(tokenProvider), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of(
                "http://localhost:5173",
                "http://192.168.18.*:5173",
                "http://192.168.0.*",
                "https://*.trycloudflare.com"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }


}
