
package br.com.komorebi.controler;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PaginaController {

    @GetMapping({"/", "/index"})
    public String index() {
        return "index";
    }

    @GetMapping("/cardapio")
    public String cardapio() {
        return "cardapio";
    }

    @GetMapping("/delivery")
    public String delivery() {
        return "delivery";
    }

    @GetMapping("/contato")
    public String contato() {
        return "contato";
    }

    @GetMapping("/login_cliente")
    public String loginCliente() {
        return "login_cliente";
    }

    @GetMapping("/termos")
    public String termos() {
        return "termos";
    }

    @GetMapping("/pagamento")
    public String pagamento() {
        return "pagamento";
    }
}
