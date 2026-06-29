package com.contabilidad.notification.client;

import com.contabilidad.notification.dto.FacturaResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "billing-document-service", url = "http://localhost:8084")
public interface BillingClient {
    @GetMapping("/api/facturas/{id}")
    FacturaResponse obtenerFactura(@PathVariable("id") Long id);
}