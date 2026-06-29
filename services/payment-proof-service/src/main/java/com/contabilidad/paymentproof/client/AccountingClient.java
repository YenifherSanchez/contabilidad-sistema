package com.contabilidad.paymentproof.client;

import com.contabilidad.paymentproof.dto.CobroRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "accounting-service", url = "http://localhost:8083")
public interface AccountingClient {
    @PostMapping("/api/cobros")
    String registrarCobro(@RequestBody CobroRequest request);
}
