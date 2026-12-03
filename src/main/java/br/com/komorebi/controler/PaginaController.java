
package br.com.komorebi.controler;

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
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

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

    @GetMapping("/delivery")
    public String delivery(Model model) {
        model.addAttribute("produtos", produtoRepository.findAll());
        return "delivery";
    }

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
