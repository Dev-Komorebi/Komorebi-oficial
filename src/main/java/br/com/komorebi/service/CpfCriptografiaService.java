
package br.com.komorebi.service;

import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class CpfCriptografiaService {

    public String criptografar(String cpf) {
        String cpfLimpo = normalizarCpf(cpf);

        return Base64.getEncoder().encodeToString(
                cpfLimpo.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String descriptografar(String cpfCriptografado) {
        try {
            byte[] dados = Base64.getDecoder().decode(cpfCriptografado);

            return new String(dados, StandardCharsets.UTF_8);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Erro ao recuperar CPF.", e
            );
        }
    }

    public String gerarHashBusca(String cpf) {
        return criptografar(cpf);
    }

    public String normalizarCpf(String cpf) {
        if (cpf == null) {
            throw new IllegalArgumentException("CPF não informado.");
        }

        String cpfLimpo = cpf.replaceAll("\\D", "");

        if (!cpfLimpo.matches("\\d{11}")) {
            throw new IllegalArgumentException("CPF inválido.");
        }

        return cpfLimpo;
    }
}
