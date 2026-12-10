
package br.com.komorebi.repository;

import br.com.komorebi.model.Cliente;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    // Buscar cliente pelo e-mail
    @Query("SELECT c FROM Cliente c WHERE LOWER(TRIM(c.email)) = LOWER(TRIM(:email))")
    Optional<Cliente> findByEmail(@Param("email") String email);

    // Buscar cliente pelo CPF de busca
    Optional<Cliente> findByCpfBusca(String cpfBusca);

    // Verificar e-mail cadastrado
    boolean existsByEmail(String email);

    // Verificar CPF cadastrado
    boolean existsByCpfBusca(String cpfBusca);

    // Contar somente usuários com perfil CLIENTE
    long countByTipoUsuarioIgnoreCase(String tipoUsuario);
}
