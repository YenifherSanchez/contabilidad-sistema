package com.contabilidad.accounting.client;

import com.contabilidad.accounting.config.FeignConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

// Debe verse algo así:
@FeignClient(name = "customer-service", url = "http://localhost:8082")
public interface CustomerClient {
    @GetMapping("/api/clientes/{id}")
    ResponseEntity<?> getCliente(@PathVariable("id") Long id);
}