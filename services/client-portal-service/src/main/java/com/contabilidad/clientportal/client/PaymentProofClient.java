package com.contabilidad.clientportal.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

@FeignClient(name = "payment-proof-service",
        url = "http://localhost:8087")  // ← aquí se indica la configuración
public interface PaymentProofClient {

    @PostMapping(value = "/api/proofs", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    String subirComprobante(
            @RequestPart("archivo") MultipartFile archivo,
            @RequestParam("facturaId") Long facturaId,
            @RequestParam("clienteId") Long clienteId);
}