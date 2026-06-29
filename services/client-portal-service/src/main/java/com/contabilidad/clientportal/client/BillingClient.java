package com.contabilidad.clientportal.client;

import com.contabilidad.clientportal.dto.FacturaResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "billing-document-service", url = "http://localhost:8084")
public interface BillingClient {

    @GetMapping("/api/facturas")
    List<FacturaResponse> listarFacturas(@RequestParam("clienteId") Long clienteId);

    @GetMapping("/api/facturas/{id}")
    FacturaResponse obtenerFactura(@PathVariable("id") Long id);
}