
package br.com.komorebi.controler;

import br.com.komorebi.model.Pedido;
import br.com.komorebi.model.Produto;
import br.com.komorebi.repository.ClienteRepository;
import br.com.komorebi.repository.PedidoRepository;
import br.com.komorebi.repository.ProdutoRepository;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Controller
public class PaginaController {

    private final ProdutoRepository produtoRepository;
    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;

    public PaginaController(
            ProdutoRepository produtoRepository,
            ClienteRepository clienteRepository,
            PedidoRepository pedidoRepository) {

        this.produtoRepository = produtoRepository;
        this.clienteRepository = clienteRepository;
        this.pedidoRepository = pedidoRepository;
    }

    @GetMapping({"/", "/index"})
    public String index() {
        return "index";
    }

    @GetMapping("/cardapio")
    public String cardapio(Model model) {

        model.addAttribute(
                "pratos",
                produtoRepository.findByCategoriaOrderByCodigoAsc("Pratos")
        );

        model.addAttribute(
                "sobremesas",
                produtoRepository.findByCategoriaOrderByCodigoAsc("Sobremesas")
        );

        return "cardapio";
    }

    // A rota /delivery fica exclusivamente no DeliveryController.

    @GetMapping("/contato")
    public String contato() {
        return "contato";
    }

    @GetMapping("/termos")
    public String termos() {
        return "termos";
    }

    @GetMapping("/pagamento")
    public String pagamento() {
        return "pagamento";
    }

    // PAINEL ADMINISTRATIVO
    @GetMapping("/admin")
    public String admin(Model model) {

        var produtos = produtoRepository.findAll();

        long totalEstoqueBaixo = produtos.stream()
                .filter(produto ->
                        produto.getQuantidadeEstoque() == null ||
                                produto.getQuantidadeEstoque() <= 5)
                .count();

        model.addAttribute("produtos", produtos);
        model.addAttribute("totalProdutos", produtos.size());
        model.addAttribute("totalClientes", clienteRepository.count());
        model.addAttribute("totalPedidos", pedidoRepository.count());
        model.addAttribute("totalEstoqueBaixo", totalEstoqueBaixo);

        model.addAttribute(
                "pedidosRecentes",
                pedidoRepository.findTop10ByOrderByDataPedidoDescHoraPedidoDesc()
        );

        return "adm";
    }

    // CONSULTA AUTOMÁTICA DOS DADOS DO PAINEL
    @GetMapping("/admin/dados")
    @ResponseBody
    public DadosAdmin dadosAdmin() {

        var produtos = produtoRepository.findAll();

        long totalEstoqueBaixo = produtos.stream()
                .filter(produto ->
                        produto.getQuantidadeEstoque() == null ||
                                produto.getQuantidadeEstoque() <= 5)
                .count();

        List<PedidoResumo> pedidos = pedidoRepository
                .findTop10ByOrderByDataPedidoDescHoraPedidoDesc()
                .stream()
                .map(this::converterPedidoResumo)
                .toList();

        return new DadosAdmin(
                produtos.size(),
                clienteRepository.count(),
                pedidoRepository.count(),
                totalEstoqueBaixo,
                pedidos
        );
    }

    private PedidoResumo converterPedidoResumo(Pedido pedido) {

        String data = pedido.getDataPedido() == null
                ? "-"
                : pedido.getDataPedido().format(
                DateTimeFormatter.ofPattern("dd/MM/yyyy")
        );

        String horario = pedido.getHoraPedido() == null
                ? "-"
                : pedido.getHoraPedido().format(
                DateTimeFormatter.ofPattern("HH:mm")
        );

        BigDecimal total = pedido.getTotalPago() == null
                ? BigDecimal.ZERO
                : pedido.getTotalPago();

        return new PedidoResumo(
                pedido.getId(),
                data,
                horario,
                pedido.getQuantidade() == null ? 0 : pedido.getQuantidade(),
                total,
                pedido.getStatus() == null ? "Pendente" : pedido.getStatus()
        );
    }

    public record DadosAdmin(
            long totalProdutos,
            long totalClientes,
            long totalPedidos,
            long totalEstoqueBaixo,
            List<PedidoResumo> pedidosRecentes
    ) {}

    public record PedidoResumo(
            Long id,
            String data,
            String horario,
            Integer quantidade,
            BigDecimal total,
            String status
    ) {}

    // REPOSIÇÃO SIMULADA DE ESTOQUE
    @PostMapping("/admin/estoque/repor/{id}")
    public String reporEstoque(
            @PathVariable Long id,
            @RequestParam Integer quantidade,
            RedirectAttributes redirectAttributes) {

        if (quantidade == null || quantidade < 1 || quantidade > 999) {
            redirectAttributes.addFlashAttribute(
                    "erroEstoque",
                    "Informe uma quantidade entre 1 e 999."
            );

            return "redirect:/admin";
        }

        Produto produto = produtoRepository.findById(id).orElse(null);

        if (produto == null) {
            redirectAttributes.addFlashAttribute(
                    "erroEstoque",
                    "Produto não encontrado."
            );

            return "redirect:/admin";
        }

        int estoqueAtual = produto.getQuantidadeEstoque() == null
                ? 0
                : produto.getQuantidadeEstoque();

        produto.setQuantidadeEstoque(estoqueAtual + quantidade);
        produto.setDisponivel(true);

        produtoRepository.save(produto);

        redirectAttributes.addFlashAttribute(
                "sucessoEstoque",
                "Reposição simulada com sucesso para " + produto.getNome() + "!"
        );

        return "redirect:/admin";
    }

    @GetMapping("/acesso-negado")
    public String acessoNegado() {
        return "acesso-negado";
    }
}
