package com.contabilidad.accounting.service.impl;

import com.contabilidad.accounting.dto.CobroRequest;
import com.contabilidad.accounting.dto.CobroResponse;
import com.contabilidad.accounting.entity.Cobro;
import com.contabilidad.accounting.repository.CobroRepository;
import com.contabilidad.accounting.service.CobroService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CobroServiceImpl implements CobroService {

    private final CobroRepository cobroRepository;

    @Override
    public void registrarCobro(CobroRequest request) {
        Cobro cobro = new Cobro();
        cobro.setFacturaId(request.getFacturaId());
        cobro.setMonto(request.getMonto());
        cobro.setFechaCobro(request.getFechaCobro() != null ? request.getFechaCobro() : java.time.LocalDate.now());
        cobro.setMetodoPago(request.getMetodoPago());
        cobro.setReferencia(request.getReferencia());
        cobro.setEstado("COMPLETADO");

        Cobro saved = cobroRepository.save(cobro);
        log.info("✅ Cobro registrado: ID={}, Factura={}, Monto={}",
                saved.getId(), saved.getFacturaId(), saved.getMonto());
    }

    @Override
    public List<CobroResponse> listarCobros() {
        return cobroRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private CobroResponse mapToResponse(Cobro cobro) {
        CobroResponse response = new CobroResponse();
        response.setId(cobro.getId());
        response.setFacturaId(cobro.getFacturaId());
        response.setFacturaNumero("F001-" + cobro.getFacturaId()); // Temporal
        response.setClienteId(1L); // Temporal, puedes mejorar con Feign
        response.setClienteNombre("Cliente " + cobro.getFacturaId());
        response.setMonto(cobro.getMonto());
        response.setFechaCobro(cobro.getFechaCobro());
        response.setMetodoPago(cobro.getMetodoPago());
        response.setReferencia(cobro.getReferencia());
        response.setEstado(cobro.getEstado());
        return response;
    }
}