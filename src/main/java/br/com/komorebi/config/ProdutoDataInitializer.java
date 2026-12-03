
package br.com.komorebi.config;

import br.com.komorebi.model.Produto;
import br.com.komorebi.repository.ProdutoRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class ProdutoDataInitializer {

    @Bean
    public CommandLineRunner cadastrarProdutos(
            ProdutoRepository produtoRepository) {

        return args -> {

            List<Object[]> produtos = List.of(

                    // PRATOS
                    new Object[]{"Unagi Nigiri", "10 unidades de enguia grelhada com teriyaki, gergelim e arroz temperado.", "Pratos", "36.00"},
                    new Object[]{"Ikura Gunkan", "10 unidades com alga nori, arroz, ovas de salmão e pepino.", "Pratos", "42.00"},
                    new Object[]{"Combinado Tradicional", "12 peças com nigiris, hossomakis, salmão, atum e camarão.", "Pratos", "68.00"},
                    new Object[]{"Experiência Kaiseki", "Menu degustação com grelhados, tempurá e sashimi de peixes nobres.", "Pratos", "210.00"},
                    new Object[]{"Sashimi de Salmão", "5 fatias frescas acompanhadas de gengibre e wasabi.", "Pratos", "38.00"},
                    new Object[]{"Tako Sashimi", "Fatias de polvo macio, levemente cozido, com pepino.", "Pratos", "52.00"},
                    new Object[]{"Ramen da Casa", "Caldo encorpado, massa artesanal, ovo marinado e vegetais.", "Pratos", "37.00"},
                    new Object[]{"Tonkatsu Teishoku", "Lombo empanado em panko, arroz, missoshiru e repolho.", "Pratos", "35.99"},
                    new Object[]{"Temaki de Salmão", "Cone de alga com arroz, salmão fresco, cebolinha e cream cheese.", "Pratos", "28.00"},
                    new Object[]{"Hot Roll Especial", "10 unidades crocantes com salmão, cream cheese e tarê.", "Pratos", "32.00"},
                    new Object[]{"Yakisoba Tradicional", "Macarrão, legumes, carne e frango ao molho oriental.", "Pratos", "39.90"},
                    new Object[]{"Gyoza Suíno", "6 pasteizinhos japoneses grelhados, recheados com carne suína.", "Pratos", "26.00"},
                    new Object[]{"Shimeji na Manteiga", "Cogumelos salteados com manteiga, shoyu e cebolinha.", "Pratos", "29.00"},
                    new Object[]{"Poke de Salmão", "Arroz, salmão, sunomono, manga, edamame e molho tarê.", "Pratos", "44.00"},
                    new Object[]{"Teppanyaki de Salmão", "Salmão grelhado na chapa com legumes e arroz japonês.", "Pratos", "62.00"},

                    // SOBREMESAS
                    new Object[]{"Sorvete de Matcha", "Duas bolas de sorvete artesanal de chá verde.", "Sobremesas", "22.00"},
                    new Object[]{"Kakigori de Morango", "Gelo raspado com calda artesanal e leite condensado.", "Sobremesas", "18.00"},
                    new Object[]{"Mochi Trio", "Três mochis nos sabores matcha, morango e chocolate.", "Sobremesas", "24.00"},
                    new Object[]{"Dorayaki", "Panquecas japonesas macias recheadas com doce de feijão azuki.", "Sobremesas", "16.00"},
                    new Object[]{"Tempurá de Sorvete", "Sorvete de creme empanado, com calda de chocolate.", "Sobremesas", "27.00"},
                    new Object[]{"Cheesecake de Yuzu", "Cheesecake leve com o aroma cítrico do yuzu.", "Sobremesas", "25.00"},
                    new Object[]{"Purin Japonês", "Pudim japonês cremoso com caramelo delicado.", "Sobremesas", "17.00"},
                    new Object[]{"Taiyaki", "Massa em formato de peixe com recheio de creme ou azuki.", "Sobremesas", "19.00"},
                    new Object[]{"Dango Mitarashi", "Bolinhos de arroz no espeto com calda agridoce de shoyu.", "Sobremesas", "15.00"},
                    new Object[]{"Parfait de Matcha", "Camadas de creme, matcha, frutas, azuki e flocos crocantes.", "Sobremesas", "29.00"}
            );

            for (int i = 0; i < produtos.size(); i++) {

                Object[] dados = produtos.get(i);

                String nome = (String) dados[0];

                if (produtoRepository.findAll().stream()
                        .anyMatch(p -> p.getNome().equalsIgnoreCase(nome))) {
                    continue;
                }

                Produto produto = new Produto();

                produto.setCodigo(i + 1);
                produto.setNome(nome);
                produto.setDescricao((String) dados[1]);
                produto.setCategoria((String) dados[2]);
                produto.setPreco(new BigDecimal((String) dados[3]));
                produto.setQuantidadeEstoque(0);
                produto.setDisponivel(true);

                produtoRepository.save(produto);
            }

        };
    }
}
