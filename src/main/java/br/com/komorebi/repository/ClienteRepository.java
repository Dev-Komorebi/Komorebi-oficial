
package br.com.komorebi.repository;

import br.com.komorebi.model.Cliente;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    Optional<Cliente> findByEmail(String email);

    Optional<Cliente> findByCpfBusca(String cpfBusca);

    boolean existsByEmail(String email);

    boolean existsByCpfBusca(String cpfBusca);
}
