
package br.com.komorebi.controler;

import br.com.komorebi.model.MensagemContato;
import br.com.komorebi.repository.MensagemContatoRepository;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@Controller
public class MensagemAdminController {

    private final MensagemContatoRepository mensagemContatoRepository;

    public MensagemAdminController(
            MensagemContatoRepository mensagemContatoRepository) {

        this.mensagemContatoRepository = mensagemContatoRepository;
    }

    @GetMapping("/admin/mensagens")
    public String listarMensagens(Model model) {

        List<MensagemContato> mensagens =
                mensagemContatoRepository.findAllByOrderByDataEnvioDesc();

        model.addAttribute("mensagens", mensagens);

        return "mensagens-contato";
    }
}
