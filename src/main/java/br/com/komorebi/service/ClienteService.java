
package br.com.komorebi.service;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.repository.ClienteRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final CpfCriptografiaService cpfCriptografiaService;
    private final BCryptPasswordEncoder passwordEncoder;

    public ClienteService(
            ClienteRepository clienteRepository,
            CpfCriptografiaService cpfCriptografiaService) {

        this.clienteRepository = clienteRepository;
        this.cpfCriptografiaService = cpfCriptografiaService;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // CADASTRAR CLIENTE
    @Transactional
    public Cliente cadastrar(Cliente cliente) {

        if (cliente.getEmail() == null || cliente.getEmail().isBlank()) {
            throw new IllegalArgumentException("Informe o e-mail.");
        }

        if (cliente.getSenha() == null || cliente.getSenha().isBlank()) {
            throw new IllegalArgumentException("Informe a senha.");
        }

        if (cliente.getCpf() == null || cliente.getCpf().isBlank()) {
            throw new IllegalArgumentException("Informe o CPF.");
        }

        String email = cliente.getEmail().trim().toLowerCase(Locale.ROOT);

        if (clienteRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Este e-mail já está cadastrado."
            );
        }

        String cpfOriginal = cliente.getCpf();

        String cpfHash = cpfCriptografiaService.gerarHashBusca(cpfOriginal);

        if (clienteRepository.existsByCpfBusca(cpfHash)) {
            throw new IllegalArgumentException(
                    "Este CPF já está cadastrado."
            );
        }

        cliente.setCpf(cpfCriptografiaService.criptografar(cpfOriginal));
        cliente.setCpfBusca(cpfHash);
        cliente.setSenha(passwordEncoder.encode(cliente.getSenha()));
        cliente.setEmail(email);

        return clienteRepository.save(cliente);
    }

    // BUSCAR CLIENTE PELO E-MAIL
    public Optional<Cliente> buscarPorEmail(String email) {

        if (email == null || email.isBlank()) {
            return Optional.empty();
        }

        return clienteRepository.findByEmail(
                email.trim().toLowerCase(Locale.ROOT)
        );
    }

    // BUSCAR CLIENTE PELO CPF
    public Optional<Cliente> buscarPorCpf(String cpf) {

        if (cpf == null || cpf.isBlank()) {
            return Optional.empty();
        }

        String cpfHash = cpfCriptografiaService.gerarHashBusca(cpf);

        return clienteRepository.findByCpfBusca(cpfHash);
    }

    // RECUPERAR CPF ORIGINAL
    public String recuperarCpf(String cpfCriptografado) {
        return cpfCriptografiaService.descriptografar(cpfCriptografado);
    }

    // VERIFICAR SENHA
    public boolean verificarSenha(
            String senhaDigitada,
            String senhaCriptografada) {

        if (senhaDigitada == null || senhaCriptografada == null) {
            return false;
        }

        return passwordEncoder.matches(
                senhaDigitada,
                senhaCriptografada
        );
    }

    // LISTAR CLIENTES
    public List<Cliente> listarTodos() {
        return clienteRepository.findAll();
    }

    // BUSCAR CLIENTE PELO ID
    public Optional<Cliente> buscarPorId(Long id) {
        return clienteRepository.findById(id);
    }
}
