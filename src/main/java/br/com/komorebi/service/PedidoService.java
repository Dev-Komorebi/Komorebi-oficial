
package br.com.komorebi.service;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.model.ItemPedido;
import br.com.komorebi.model.Pagamento;
import br.com.komorebi.model.Pedido;
import br.com.komorebi.model.Produto;

import br.com.komorebi.repository.ClienteRepository;
import br.com.komorebi.repository.PedidoRepository;
import br.com.komorebi.repository.ProdutoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class PedidoService {

    private static final BigDecimal TAXA_ENTREGA =
            new BigDecimal("10.00");

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;
    private final ProdutoRepository produtoRepository;

    public PedidoService(
            PedidoRepository pedidoRepository,
            ClienteRepository clienteRepository,
            ProdutoRepository produtoRepository) {

        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
        this.produtoRepository = produtoRepository;
    }

    public record ItemSolicitado(
            Long produtoId,
            Integer quantidade
    ) {}

    @Transactional
    public Pedido cadastrarPedido(
            String emailCliente,
            List<ItemSolicitado> itensSolicitados,
            String formaPagamento) {

        // VALIDAÇÃO DO CLIENTE
        if (emailCliente == null || emailCliente.isBlank()) {
            throw new IllegalArgumentException(
                    "Cliente não identificado."
            );
        }

        // VALIDAÇÃO DOS ITENS
        if (itensSolicitados == null || itensSolicitados.isEmpty()) {
            throw new IllegalArgumentException(
                    "O pedido não possui produtos."
            );
        }

        // VALIDAÇÃO DA FORMA DE PAGAMENTO
        if (formaPagamento == null ||
                !List.of(
                        "PIX",
                        "CARTAO_CREDITO",
                        "CARTAO_DEBITO"
                ).contains(formaPagamento)) {

            throw new IllegalArgumentException(
                    "Forma de pagamento inválida."
            );
        }

        // BUSCA O CLIENTE AUTENTICADO
        Cliente cliente = clienteRepository
                .findByEmail(emailCliente)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cliente não encontrado."
                        )
                );

        // CRIA O PEDIDO
        Pedido pedido = new Pedido();

        pedido.setCliente(cliente);
        pedido.setDataPedido(LocalDate.now());
        pedido.setHoraPedido(LocalTime.now());
        pedido.setFormaPagamento(formaPagamento);
        pedido.setStatus("AGUARDANDO_PAGAMENTO");

        BigDecimal subtotal = BigDecimal.ZERO;
        int quantidadeTotal = 0;

        // PROCESSA CADA PRODUTO
        for (ItemSolicitado solicitado : itensSolicitados) {

            if (solicitado == null ||
                    solicitado.produtoId() == null ||
                    solicitado.produtoId() <= 0 ||
                    solicitado.quantidade() == null ||
                    solicitado.quantidade() <= 0) {

                throw new IllegalArgumentException(
                        "Item do pedido inválido."
                );
            }

            // BUSCA O PRODUTO PELO ID REAL DO BANCO
            Produto produto = produtoRepository
                    .findById(solicitado.produtoId())
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Produto não encontrado. ID: "
                                            + solicitado.produtoId()
                            )
                    );

            if (!Boolean.TRUE.equals(produto.getDisponivel())) {
                throw new IllegalArgumentException(
                        "O produto " + produto.getNome()
                                + " não está disponível."
                );
            }

            if (produto.getPreco() == null ||
                    produto.getPreco().compareTo(BigDecimal.ZERO) < 0) {

                throw new IllegalArgumentException(
                        "Preço inválido para o produto "
                                + produto.getNome()
                );
            }

            // CRIA O ITEM DO PEDIDO
            ItemPedido item = new ItemPedido();

            item.setPedido(pedido);
            item.setProduto(produto);
            item.setQuantidade(solicitado.quantidade());

            pedido.getItens().add(item);

            // CALCULA O PREÇO UTILIZANDO O BANCO
            BigDecimal valorItem = produto.getPreco()
                    .multiply(
                            BigDecimal.valueOf(
                                    solicitado.quantidade()
                            )
                    );

            subtotal = subtotal.add(valorItem);

            quantidadeTotal += solicitado.quantidade();
        }

        // CALCULA O TOTAL
        BigDecimal total = subtotal.add(TAXA_ENTREGA);

        pedido.setQuantidade(quantidadeTotal);
        pedido.setTotalPago(total);

        // CRIA O PAGAMENTO DEMONSTRATIVO
        Pagamento pagamento = new Pagamento();

        pagamento.setMetodoPagamento(formaPagamento);
        pagamento.setStatusPagamento("AGUARDANDO_PAGAMENTO");
        pagamento.setValorPago(total);
        pagamento.setDataPagamento(LocalDate.now());

        pedido.setPagamento(pagamento);

        // SALVA O PEDIDO, OS ITENS E O PAGAMENTO
        // O CASCADE ALL DA ENTIDADE PEDIDO DEVE ESTAR CONFIGURADO.
        return pedidoRepository.save(pedido);
    }
}
