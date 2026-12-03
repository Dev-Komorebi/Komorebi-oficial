
package br.com.komorebi.config;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.repository.ClienteRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class Inicializar {

    @Bean
    public CommandLineRunner inicializarAdmin(
            ClienteRepository clienteRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            String email = "admin@gmail.com";

            Cliente admin = clienteRepository.findByEmail(email)
                    .orElse(null);

            if (admin == null) {

                admin = new Cliente();
                admin.setNome("Administrador");
                admin.setEmail(email);
                admin.setSenha(passwordEncoder.encode("admin123"));
                admin.setTipoUsuario("ADMIN");

                clienteRepository.save(admin);

                System.out.println("ADMINISTRADOR CRIADO!");

            } else if (!"ADMIN".equalsIgnoreCase(admin.getTipoUsuario())) {

                admin.setTipoUsuario("ADMIN");
                clienteRepository.save(admin);
            }

            System.out.println("================================");
            System.out.println("ADMINISTRADOR KOMOREBI");
            System.out.println("E-mail: admin@gmail.com");
            System.out.println("Senha: admin123");
            System.out.println("================================");
        };
    }
}
