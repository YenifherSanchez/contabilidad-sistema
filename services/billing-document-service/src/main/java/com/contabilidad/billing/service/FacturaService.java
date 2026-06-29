package com.contabilidad.billing.service;

import java.util.List;

import org.springframework.core.io.Resource;

import com.contabilidad.billing.dto.FacturaRequest;
import com.contabilidad.billing.dto.FacturaResponse;
import com.contabilidad.billing.dto.GenerarFacturaRequest;

public interface FacturaService {
    FacturaResponse guardarFactura(FacturaRequest request) throws Exception;

    Resource descargarFactura(Long id) throws Exception;

    FacturaResponse generarFacturaDesdeDatos(GenerarFacturaRequest request) throws Exception;

    FacturaResponse obtenerFactura(Long id);

    void actualizarEstadoFactura(Long id, String nuevoEstado);

    List<FacturaResponse> listarFacturasPorCliente(Long clienteId);

    List<FacturaResponse> listarTodasFacturas();

}