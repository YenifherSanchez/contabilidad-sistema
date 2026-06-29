package com.contabilidad.billing.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import com.contabilidad.billing.dto.CustomerResponse;

@FeignClient(name = "customer-service", url = "http://localhost:8082", path = "/api/clientes")
public interface CustomerClient {

    @GetMapping("/{id}")
    CustomerResponse getCustomerById(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authorization);

    @GetMapping("/ruc/{ruc}")
    CustomerResponse getCustomerByRuc(
            @PathVariable("ruc") String ruc,
            @RequestHeader("Authorization") String authorization);

    @GetMapping("/usuario/{userId}")
    CustomerResponse getClienteByUserId(
            @PathVariable("userId") Long userId,
            @RequestHeader("Authorization") String authorization);
}