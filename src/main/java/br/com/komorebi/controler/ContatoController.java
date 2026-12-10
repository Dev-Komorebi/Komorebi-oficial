
package br.com.komorebi.controler;

import br.com.komorebi.model.MensagemContato;
import br.com.komorebi.repository.MensagemContatoRepository;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class ContatoController {

    private final MensagemContatoRepository mensagemRepository;

    public ContatoController(
            MensagemContatoRepository mensagemRepository) {
        this.mensagemRepository = mensagemRepository;
    }

    // RECEBER E SALVAR MENSAGEM DO FORMULÁRIO
    @PostMapping("/contato/enviar")
    public String enviarMensagem(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String telefone,
            @RequestParam(name = "motivo", required = false, defaultValue = "") String motivo,
            @RequestParam(required = false) String mensagem,
            RedirectAttributes redirectAttributes) {

        // VALIDAR CAMPOS OBRIGATÓRIOS
        if (nome == null || nome.isBlank()
                || email == null || email.isBlank()
                || motivo.isBlank()
                || mensagem == null || mensagem.isBlank()) {

            redirectAttributes.addFlashAttribute(
                    "erroContato",
                    "Preencha todos os campos obrigatórios."
            );

            return "redirect:/contato";
        }

        // VALIDAR TAMANHO DOS CAMPOS
        if (nome.trim().length() > 100
                || email.trim().length() > 150
                || (telefone != null && telefone.trim().length() > 20)
                || motivo.trim().length() > 50
                || mensagem.trim().length() > 10000) {

            redirectAttributes.addFlashAttribute(
                    "erroContato",
                    "Um ou mais campos ultrapassaram o limite permitido."
            );

            return "redirect:/contato";
        }

        // CRIAR MENSAGEM
        MensagemContato novaMensagem = new MensagemContato();

        novaMensagem.setNome(nome.trim());
        novaMensagem.setEmail(email.trim());

        novaMensagem.setTelefone(
                telefone == null || telefone.isBlank()
                        ? null : telefone.trim()
        );

        novaMensagem.setAssunto(motivo.trim());
        novaMensagem.setMensagem(mensagem.trim());
        novaMensagem.setLida(false);

        // SALVAR NO BANCO
        mensagemRepository.save(novaMensagem);

        redirectAttributes.addFlashAttribute(
                "sucessoContato",
                "Sua mensagem foi enviada com sucesso!"
        );

        return "redirect:/contato";
    }

    // LISTAR MENSAGENS - ADMINISTRADOR
    @GetMapping("/admin/mensagens-contato")
    public String listarMensagens(Model model) {

        model.addAttribute(
                "mensagens",
                mensagemRepository.findAllByOrderByDataEnvioDesc()
        );

        model.addAttribute(
                "totalMensagensNaoLidas",
                mensagemRepository.countByLidaFalse()
        );

        return "mensagens-contato";
    }

    // MARCAR MENSAGEM COMO LIDA
    @PostMapping("/admin/mensagens-contato/{id}/lida")
    public String marcarComoLida(@PathVariable Long id) {

        mensagemRepository.findById(id).ifPresent(mensagem -> {
            mensagem.setLida(true);
            mensagemRepository.save(mensagem);
        });

        return "redirect:/admin/mensagens-contato";
    }

    // EXCLUIR MENSAGEM
    @PostMapping("/admin/mensagens-contato/{id}/excluir")
    public String excluirMensagem(@PathVariable Long id) {

        mensagemRepository.deleteById(id);

        return "redirect:/admin/mensagens-contato";
    }
}
