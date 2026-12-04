
package br.com.komorebi.controler;

import br.com.komorebi.model.Pedido;
import br.com.komorebi.service.PedidoService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    public record PedidoRequest(
            List<PedidoService.ItemSolicitado> itens,
            String formaPagamento
    ) {}

    @PostMapping
    public ResponseEntity<?> cadastrarPedido(
            @RequestBody(required = false) PedidoRequest request,
            Authentication authentication) {

        try {
            if (authentication == null ||
                    !authentication.isAuthenticated()) {

                return ResponseEntity.status(401)
                        .body(Map.of(
                                "erro",
                                "Cliente não autenticado."
                        ));
            }

            if (request == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of(
                                "erro",
                                "Dados do pedido não enviados."
                        ));
            }

            Pedido pedido = pedidoService.cadastrarPedido(
                    authentication.getName(),
                    request.itens(),
                    request.formaPagamento()
            );

            return ResponseEntity.ok(Map.of(
                    "mensagem", "Pedido registrado com sucesso!",
                    "pedidoId", pedido.getId(),
                    "status", pedido.getStatus(),
                    "total", pedido.getTotalPago()
            ));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(Map.of("erro", e.getMessage()));
        }
    }
}
