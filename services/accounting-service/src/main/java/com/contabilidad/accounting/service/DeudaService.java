package com.contabilidad.accounting.service;


import com.contabilidad.accounting.dto.DeudaRequest;
import com.contabilidad.accounting.dto.DeudaResponse;
import com.contabilidad.accounting.dto.PagoRequest;
import com.contabilidad.accounting.dto.PagoResponse;
import com.contabilidad.accounting.dto.SaldoResponse;
import java.util.List;

public interface DeudaService {
    DeudaResponse registrarDeuda(DeudaRequest request);
    PagoResponse registrarPago(PagoRequest request);
    SaldoResponse obtenerSaldoCliente(Long clienteId);
    List<DeudaResponse> listarDeudasPorCliente(Long clienteId);
}