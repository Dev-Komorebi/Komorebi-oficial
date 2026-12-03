
package br.com.komorebi.service;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.repository.ClienteRepository;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import org.springframework.stereotype.Service;

@Service
public class ClienteDetailsService implements UserDetailsService {

    private final ClienteRepository clienteRepository;

    public ClienteDetailsService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        Cliente cliente = clienteRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Usuário não encontrado."
                        )
                );

        String tipoUsuario = cliente.getTipoUsuario();

        if (tipoUsuario == null || tipoUsuario.isBlank()) {
            tipoUsuario = "CLIENTE";
        }

        tipoUsuario = tipoUsuario.trim().toUpperCase();

        if (!tipoUsuario.equals("ADMIN")
                && !tipoUsuario.equals("CLIENTE")) {

            throw new UsernameNotFoundException(
                    "Perfil de usuário inválido."
            );
        }

        return User.builder()
                .username(cliente.getEmail())
                .password(cliente.getSenha())
                .roles(tipoUsuario)
                .build();
    }
}
