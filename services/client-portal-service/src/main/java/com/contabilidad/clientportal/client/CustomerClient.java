package com.contabilidad.clientportal.client;

import com.contabilidad.clientportal.dto.CustomerResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "customer-service", url = "http://localhost:8082", path = "/api/clientes")
public interface CustomerClient {

    @GetMapping("/usuario/{userId}")
    CustomerResponse getClienteByUserId(@PathVariable("userId") Long userId);
}