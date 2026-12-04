
package br.com.komorebi.controler;

import br.com.komorebi.model.Produto;
import br.com.komorebi.repository.ProdutoRepository;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Controller
public class DeliveryController {

    private final ProdutoRepository produtoRepository;

    public DeliveryController(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    @GetMapping("/delivery")
    public String delivery(Model model) {

        List<Produto> produtos = produtoRepository.findAll();

        Map<String, Long> produtoIds = new LinkedHashMap<>();

        for (Produto produto : produtos) {

            if (produto.getNome() != null && produto.getId() != null) {

                produtoIds.putIfAbsent(
                        produto.getNome(),
                        produto.getId()
                );
            }
        }

        model.addAttribute("produtos", produtos);
        model.addAttribute("produtoIds", produtoIds);

        return "delivery";
    }
}
