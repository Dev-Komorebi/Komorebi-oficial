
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
import org.springframework.web.bind.annotation.RequestMapping;

import org.springframework.http.ResponseEntity;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final ClienteRepository clienteRepository;
    private final ProdutoRepository produtoRepository;
    private final PedidoRepository pedidoRepository;

    public AdminController(
            ClienteRepository clienteRepository,
            ProdutoRepository produtoRepository,
            PedidoRepository pedidoRepository) {

        this.clienteRepository = clienteRepository;
        this.produtoRepository = produtoRepository;
        this.pedidoRepository = pedidoRepository;
    }

    // PAINEL ADMINISTRATIVO
    @GetMapping
    public String painel(Model model) {

        List<Produto> produtos = produtoRepository.findAll();

        List<Pedido> pedidosRecentes =
                pedidoRepository.findTop10ByOrderByDataPedidoDescHoraPedidoDesc();

        // Conta exclusivamente os usuários CLIENTE.
        // Usuários ADMIN não entram nessa contagem.
        long totalClientes =
                clienteRepository.countByTipoUsuarioIgnoreCase("CLIENTE");

        long totalProdutos = produtoRepository.count();

        long totalPedidos = pedidoRepository.count();

        long totalEstoqueBaixo = produtos.stream()
                .filter(produto ->
                        produto.getQuantidadeEstoque() == null
                                || produto.getQuantidadeEstoque() <= 5)
                .count();

        model.addAttribute("produtos", produtos);
        model.addAttribute("pedidosRecentes", pedidosRecentes);

        model.addAttribute("totalClientes", totalClientes);
        model.addAttribute("totalProdutos", totalProdutos);
        model.addAttribute("totalPedidos", totalPedidos);
        model.addAttribute("totalEstoqueBaixo", totalEstoqueBaixo);

        return "adm";
    }

    // DADOS PARA ATUALIZAÇÃO AUTOMÁTICA DO PAINEL
    @GetMapping("/dados")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> dadosPainel() {

        List<Produto> produtos = produtoRepository.findAll();

        List<Pedido> pedidosRecentes =
                pedidoRepository.findTop10ByOrderByDataPedidoDescHoraPedidoDesc();

        // A mesma regra de contagem é usada na atualização automática.
        long totalClientes =
                clienteRepository.countByTipoUsuarioIgnoreCase("CLIENTE");

        long totalProdutos = produtoRepository.count();

        long totalPedidos = pedidoRepository.count();

        long totalEstoqueBaixo = produtos.stream()
                .filter(produto ->
                        produto.getQuantidadeEstoque() == null
                                || produto.getQuantidadeEstoque() <= 5)
                .count();

        List<Map<String, Object>> pedidosJson = new ArrayList<>();

        DateTimeFormatter formatoData =
                DateTimeFormatter.ofPattern("dd/MM/yyyy");

        DateTimeFormatter formatoHora =
                DateTimeFormatter.ofPattern("HH:mm");

        for (Pedido pedido : pedidosRecentes) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", pedido.getId());

            item.put(
                    "data",
                    pedido.getDataPedido() != null
                            ? pedido.getDataPedido().format(formatoData)
                            : "-"
            );

            item.put(
                    "horario",
                    pedido.getHoraPedido() != null
                            ? pedido.getHoraPedido().format(formatoHora)
                            : "-"
            );

            item.put(
                    "quantidade",
                    pedido.getQuantidade() != null
                            ? pedido.getQuantidade()
                            : 0
            );

            item.put(
                    "total",
                    pedido.getTotalPago() != null
                            ? pedido.getTotalPago()
                            : 0
            );

            item.put(
                    "status",
                    pedido.getStatus() != null
                            ? pedido.getStatus()
                            : "Pendente"
            );

            pedidosJson.add(item);
        }

        Map<String, Object> dados = new LinkedHashMap<>();

        dados.put("totalProdutos", totalProdutos);
        dados.put("totalClientes", totalClientes);
        dados.put("totalPedidos", totalPedidos);
        dados.put("totalEstoqueBaixo", totalEstoqueBaixo);
        dados.put("pedidosRecentes", pedidosJson);

        return ResponseEntity.ok(dados);
    }

    // REPOSIÇÃO SIMULADA DE ESTOQUE
    @PostMapping("/estoque/repor/{id}")
    public String reporEstoque(
            @PathVariable Long id,
            @RequestParam Integer quantidade,
            RedirectAttributes redirectAttributes) {

        if (quantidade == null || quantidade < 1 || quantidade > 999) {

            redirectAttributes.addFlashAttribute(
                    "erroEstoque",
                    "Informe uma quantidade válida para reposição."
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

        int estoqueAtual = produto.getQuantidadeEstoque() != null
                ? produto.getQuantidadeEstoque()
                : 0;

        produto.setQuantidadeEstoque(estoqueAtual + quantidade);

        produtoRepository.save(produto);

        redirectAttributes.addFlashAttribute(
                "sucessoEstoque",
                "Estoque do produto " + produto.getNome()
                        + " atualizado com sucesso!"
        );

        return "redirect:/admin";
    }
}
