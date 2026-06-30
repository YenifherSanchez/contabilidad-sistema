package com.contabilidad.customer.service.impl;

import com.contabilidad.customer.client.AuthClient;
import com.contabilidad.customer.dto.AuthRegisterRequest;
import com.contabilidad.customer.dto.AuthUserResponse;
import com.contabilidad.customer.dto.ClienteRequest;
import com.contabilidad.customer.dto.ClienteResponse;
import com.contabilidad.customer.entity.Cliente;
import com.contabilidad.customer.repository.ClienteRepository;
import com.contabilidad.customer.service.ClienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository clienteRepository;
    private final AuthClient authClient;

    @Override
    public Page<Cliente> findAllWithFilters(String ruc, String razonSocial, String email, Pageable pageable) {
        return clienteRepository.findAllWithFilters(ruc, razonSocial, email, pageable);
    }

    @Override
    public List<Cliente> getAllClientes() {
        return clienteRepository.findAll();
    }

    @Override
    public Optional<Cliente> getClienteById(Long id) {
        return clienteRepository.findById(id);
    }

    @Override
    public Optional<Cliente> getClienteByUserId(Long userId) {
        return clienteRepository.findByUserId(userId);
    }

    @Override
    public Optional<Cliente> getClienteByRuc(String ruc) {
        return clienteRepository.findByRuc(ruc);
    }

    @Override
    @Transactional
    public Cliente createCliente(ClienteRequest request, String authorizationHeader) {
        clienteRepository.findByRuc(request.getRuc()).ifPresent(c -> {
            throw new RuntimeException("El RUC " + request.getRuc() + " ya está registrado");
        });

        clienteRepository.findByEmail(request.getEmail()).ifPresent(c -> {
            throw new RuntimeException("El email " + request.getEmail() + " ya está registrado");
        });

        Long userId = request.getUserId();
        if (userId == null) {
            userId = crearUsuarioPortal(request, authorizationHeader);
        }

        Cliente cliente = new Cliente();
        cliente.setRuc(request.getRuc());
        cliente.setRazonSocial(request.getRazonSocial());
        cliente.setNombreComercial(request.getNombreComercial());
        cliente.setEmail(request.getEmail());
        cliente.setTelefono(request.getTelefono());
        cliente.setDireccion(request.getDireccion());
        cliente.setDireccionFiscal(request.getDireccionFiscal());
        cliente.setEmailFactura(request.getEmailFactura());
        cliente.setUserId(userId);
        cliente.setActivo(true);

        return clienteRepository.save(cliente);
    }

    private Long crearUsuarioPortal(ClienteRequest request, String authorizationHeader) {
        String password = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : "Cliente123!";

        AuthRegisterRequest reg = new AuthRegisterRequest();
        reg.setEmail(request.getEmail());
        reg.setPassword(password);
        reg.setRol("USUARIO");

        ResponseEntity<AuthUserResponse> response = authClient.register(reg, authorizationHeader);
        if (response.getBody() == null || response.getBody().getUserId() == null) {
            throw new RuntimeException("No se pudo crear el usuario de acceso para el cliente");
        }
        return response.getBody().getUserId();
    }

    @Override
    @Transactional
    public Cliente updateCliente(Long id, ClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado con ID: " + id));

        // ✅ Verificar RUC único (si cambió)
        if (!cliente.getRuc().equals(request.getRuc())) {
            clienteRepository.findByRuc(request.getRuc()).ifPresent(c -> {
                throw new RuntimeException("El RUC " + request.getRuc() + " ya está registrado");
            });
        }

        // ✅ Verificar email único (si cambió)
        if (!cliente.getEmail().equals(request.getEmail())) {
            clienteRepository.findByEmail(request.getEmail()).ifPresent(c -> {
                throw new RuntimeException("El email " + request.getEmail() + " ya está registrado");
            });
        }

        cliente.setRuc(request.getRuc());
        cliente.setRazonSocial(request.getRazonSocial());
        cliente.setNombreComercial(request.getNombreComercial());
        cliente.setEmail(request.getEmail());
        cliente.setTelefono(request.getTelefono());
        cliente.setDireccion(request.getDireccion());
        cliente.setDireccionFiscal(request.getDireccionFiscal());
        cliente.setEmailFactura(request.getEmailFactura());
        cliente.setUserId(request.getUserId());

        return clienteRepository.save(cliente);
    }

    @Override
    @Transactional
    public void softDelete(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado con ID: " + id));
        clienteRepository.softDelete(id);
    }

    @Override
    public ClienteResponse mapToResponse(Cliente cliente) {
        ClienteResponse response = new ClienteResponse();
        response.setId(cliente.getId());
        response.setRuc(cliente.getRuc());
        response.setRazonSocial(cliente.getRazonSocial());
        response.setNombreComercial(cliente.getNombreComercial());
        response.setEmail(cliente.getEmail());
        response.setTelefono(cliente.getTelefono());
        response.setDireccion(cliente.getDireccion());
        response.setDireccionFiscal(cliente.getDireccionFiscal());
        response.setEmailFactura(cliente.getEmailFactura());
        response.setUserId(cliente.getUserId());
        response.setContadorId(cliente.getContador() != null ? cliente.getContador().getId() : null);
        response.setActivo(cliente.getActivo());
        response.setCreatedAt(cliente.getCreatedAt());
        response.setUpdatedAt(cliente.getUpdatedAt());
        return response;
    }
}