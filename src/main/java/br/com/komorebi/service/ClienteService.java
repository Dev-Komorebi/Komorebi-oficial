
package br.com.komorebi.service;

import br.com.komorebi.model.Cliente;
import br.com.komorebi.repository.ClienteRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final CpfCriptografiaService cpfCriptografiaService;
    private final PasswordEncoder passwordEncoder;

    public ClienteService(
            ClienteRepository clienteRepository,
            CpfCriptografiaService cpfCriptografiaService,
            PasswordEncoder passwordEncoder) {

        this.clienteRepository = clienteRepository;
        this.cpfCriptografiaService = cpfCriptografiaService;
        this.passwordEncoder = passwordEncoder;
    }

    // CADASTRAR CLIENTE
    @Transactional
    public Cliente cadastrar(Cliente cliente) {

        if (cliente == null) {
            throw new IllegalArgumentException("Dados do cliente não informados.");
        }

        if (cliente.getNome() == null || cliente.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome.");
        }

        if (cliente.getEmail() == null || cliente.getEmail().isBlank()) {
            throw new IllegalArgumentException("Informe o e-mail.");
        }

        if (cliente.getSenha() == null || cliente.getSenha().isBlank()) {
            throw new IllegalArgumentException("Informe a senha.");
        }

        if (cliente.getCpf() == null || cliente.getCpf().isBlank()) {
            throw new IllegalArgumentException("Informe o CPF.");
        }

        String senhaOriginal = cliente.getSenha();

        if (senhaOriginal.length() < 8) {
            throw new IllegalArgumentException(
                    "A senha precisa ter pelo menos 8 caracteres."
            );
        }

        String email = cliente.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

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

        // Normaliza o e-mail
        cliente.setEmail(email);

        // Protege o CPF
        cliente.setCpf(
                cpfCriptografiaService.criptografar(cpfOriginal)
        );

        cliente.setCpfBusca(cpfHash);

        // Criptografa a senha uma única vez com BCrypt
        cliente.setSenha(
                passwordEncoder.encode(senhaOriginal)
        );

        // Todo cadastro novo começa como CLIENTE
        cliente.setTipoUsuario("CLIENTE");

        return clienteRepository.saveAndFlush(cliente);
    }

    // BUSCAR CLIENTE PELO E-MAIL
    @Transactional(readOnly = true)
    public Optional<Cliente> buscarPorEmail(String email) {

        if (email == null || email.isBlank()) {
            return Optional.empty();
        }

        String emailNormalizado = email
                .trim()
                .toLowerCase(Locale.ROOT);

        return clienteRepository.findByEmail(emailNormalizado);
    }

    // BUSCAR CLIENTE PELO CPF
    @Transactional(readOnly = true)
    public Optional<Cliente> buscarPorCpf(String cpf) {

        if (cpf == null || cpf.isBlank()) {
            return Optional.empty();
        }

        String cpfHash = cpfCriptografiaService.gerarHashBusca(cpf);

        return clienteRepository.findByCpfBusca(cpfHash);
    }

    // RECUPERAR CPF
    public String recuperarCpf(String cpfCriptografado) {

        if (cpfCriptografado == null || cpfCriptografado.isBlank()) {
            return "";
        }

        return cpfCriptografiaService.descriptografar(cpfCriptografado);
    }

    // VERIFICAR SENHA
    public boolean verificarSenha(
            String senhaDigitada,
            String senhaArmazenada) {

        if (senhaDigitada == null || senhaArmazenada == null) {
            return false;
        }

        return passwordEncoder.matches(
                senhaDigitada,
                senhaArmazenada
        );
    }

    // LISTAR CLIENTES
    @Transactional(readOnly = true)
    public List<Cliente> listarTodos() {
        return clienteRepository.findAll();
    }

    // BUSCAR CLIENTE PELO ID
    @Transactional(readOnly = true)
    public Optional<Cliente> buscarPorId(Long id) {
        return clienteRepository.findById(id);
    }
}
