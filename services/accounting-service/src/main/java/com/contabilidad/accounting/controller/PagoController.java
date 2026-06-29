package com.contabilidad.accounting.controller;

import com.contabilidad.accounting.dto.PagoRequest;
import com.contabilidad.accounting.dto.PagoResponse;
import com.contabilidad.accounting.service.DeudaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {
    @Autowired private DeudaService deudaService;

    @PostMapping
    public ResponseEntity<PagoResponse> registrarPago(@RequestBody PagoRequest request) {
        return ResponseEntity.ok(deudaService.registrarPago(request));
    }
}