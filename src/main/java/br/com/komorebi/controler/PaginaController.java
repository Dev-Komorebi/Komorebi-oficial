
    package br.com.komorebi.controler;

    import br.com.komorebi.repository.ProdutoRepository;

    import org.springframework.stereotype.Controller;
    import org.springframework.ui.Model;
    import org.springframework.web.bind.annotation.GetMapping;

    @Controller
    public class PaginaController {

        private final ProdutoRepository produtoRepository;

        public PaginaController(ProdutoRepository produtoRepository) {
            this.produtoRepository = produtoRepository;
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

        @GetMapping("/acesso-negado")
        public String acessoNegado() {
            return "acesso-negado";
        }
    }
