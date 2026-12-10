
package br.com.komorebi.repository;

import br.com.komorebi.model.MensagemContato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MensagemContatoRepository extends JpaRepository<MensagemContato, Long> {

    List<MensagemContato> findAllByOrderByDataEnvioDesc();

    long countByLidaFalse();

    List<MensagemContato> findByLidaFalseOrderByDataEnvioDesc();

}
