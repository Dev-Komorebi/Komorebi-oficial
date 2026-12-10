
package br.com.komorebi.config;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.repository.ClienteRepository;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;

import java.util.Locale;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(
            ClienteRepository clienteRepository) {

        return email -> {
            System.out.println("[KOMOREBI LOGIN] UserDetailsService chamado.");

            if (email == null || email.isBlank()) {
                throw new UsernameNotFoundException("E-mail não informado.");
            }

            String emailNormalizado = email.trim().toLowerCase(Locale.ROOT);

            var clienteEncontrado =
                    clienteRepository.findByEmail(emailNormalizado);

            System.out.println("[KOMOREBI LOGIN] Cliente encontrado: "
                    + clienteEncontrado.isPresent());

            Cliente cliente = clienteEncontrado.orElseThrow(() ->
                    new UsernameNotFoundException("Usuário não encontrado.")
            );

            String senhaBanco = cliente.getSenha();

            System.out.println("[KOMOREBI LOGIN] Senha cadastrada: "
                    + (senhaBanco != null && !senhaBanco.isBlank()));

            System.out.println("[KOMOREBI LOGIN] Tamanho do hash: "
                    + (senhaBanco == null ? 0 : senhaBanco.length()));

            System.out.println("[KOMOREBI LOGIN] Hash BCrypt: "
                    + (senhaBanco != null
                    && senhaBanco.matches("^\\$2[aby]\\$.{56}$")));

            if (senhaBanco == null || senhaBanco.isBlank()) {
                throw new UsernameNotFoundException("Senha não cadastrada.");
            }

            String perfil = cliente.getTipoUsuario();

            if (perfil == null || perfil.isBlank()) {
                perfil = "CLIENTE";
            }

            perfil = perfil.trim().toUpperCase(Locale.ROOT);

            if (perfil.startsWith("ROLE_")) {
                perfil = perfil.substring(5);
            }

            if (!perfil.equals("CLIENTE") && !perfil.equals("ADMIN")) {
                throw new UsernameNotFoundException("Perfil inválido.");
            }

            return User.withUsername(emailNormalizado)
                    .password(senhaBanco)
                    .authorities(
                            new SimpleGrantedAuthority("ROLE_" + perfil)
                    )
                    .build();
        };
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(
            @Qualifier("userDetailsService")
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            DaoAuthenticationProvider authenticationProvider) throws Exception {

        http
                .authenticationProvider(authenticationProvider)

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(
                                "/",
                                "/index",
                                "/login",
                                "/login-cliente",
                                "/error",
                                "/cadastro",
                                "/contato",
                                "/contato/enviar",
                                "/termos",
                                "/cardapio",
                                "/acesso-negado",
                                "/css/**",
                                "/js/**",
                                "/img/**",
                                "/images/**",
                                "/favicon.ico"
                        ).permitAll()

                        .requestMatchers("/admin", "/admin/**")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                "/delivery",
                                "/delivery/**",
                                "/pedido/**",
                                "/pedidos/**",
                                "/pagamento/**",
                                "/checkout/**"
                        ).hasRole("CLIENTE")

                        .anyRequest().authenticated()
                )

                .formLogin(form -> form
                        .loginPage("/login-cliente")
                        .loginProcessingUrl("/login")
                        .usernameParameter("email")
                        .passwordParameter("senha")
                        .failureUrl("/login-cliente?erro")
                        .successHandler((request, response, authentication) -> {

                            boolean administrador = authentication
                                    .getAuthorities()
                                    .stream()
                                    .anyMatch(authority ->
                                            authority.getAuthority()
                                                    .equals("ROLE_ADMIN")
                                    );

                            if (administrador) {
                                response.sendRedirect("/admin");
                            } else {
                                response.sendRedirect("/delivery");
                            }
                        })
                        .permitAll()
                )

                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/login-cliente")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .deleteCookies("JSESSIONID")
                        .permitAll()
                )

                .exceptionHandling(exception ->
                        exception.accessDeniedPage("/acesso-negado")
                );

        return http.build();
    }
}
    