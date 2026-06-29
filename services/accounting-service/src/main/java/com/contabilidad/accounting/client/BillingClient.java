package com.contabilidad.accounting.client;

import com.contabilidad.accounting.dto.InvoiceDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@FeignClient(name = "billing-document-service", url = "http://localhost:8084") // o usa Eureka
public interface BillingClient {

    @GetMapping("/api/facturas/{id}")
    InvoiceDTO obtenerFactura(@PathVariable("id") Long id);

    @PutMapping("/api/facturas/{id}/estado")
    void actualizarEstadoFactura(@PathVariable("id") Long id, @RequestParam("estado") String estado);
}