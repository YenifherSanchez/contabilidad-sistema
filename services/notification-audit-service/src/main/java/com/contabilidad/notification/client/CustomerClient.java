package com.contabilidad.notification.client;

import com.contabilidad.notification.config.FeignConfig;

import com.contabilidad.notification.dto.CustomerResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "customer-service", url = "http://localhost:8082", configuration = FeignConfig.class)
public interface CustomerClient {

    @GetMapping("/api/clientes/{id}")
    CustomerResponse getClienteById(@PathVariable("id") Long id);

    @GetMapping("/api/clientes/usuario/{userId}")
    CustomerResponse getClienteByUserId(@PathVariable("userId") Long userId);
}