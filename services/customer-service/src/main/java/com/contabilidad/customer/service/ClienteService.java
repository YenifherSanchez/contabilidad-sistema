package com.contabilidad.customer.service;

import com.contabilidad.customer.dto.ClienteRequest;
import com.contabilidad.customer.dto.ClienteResponse;
import com.contabilidad.customer.entity.Cliente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface ClienteService {
    Page<Cliente> findAllWithFilters(String ruc, String razonSocial, String email, Pageable pageable);

    List<Cliente> getAllClientes();

    Optional<Cliente> getClienteById(Long id);

    Optional<Cliente> getClienteByUserId(Long userId);

    Optional<Cliente> getClienteByRuc(String ruc);

    Cliente createCliente(ClienteRequest request, String authorizationHeader);

    Cliente updateCliente(Long id, ClienteRequest request);

    void softDelete(Long id);

    ClienteResponse mapToResponse(Cliente cliente);
}