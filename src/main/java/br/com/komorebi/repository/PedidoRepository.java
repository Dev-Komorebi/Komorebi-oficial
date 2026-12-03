
package br.com.komorebi.repository;

import br.com.komorebi.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findTop10ByOrderByDataPedidoDescHoraPedidoDesc();
}
