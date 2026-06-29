package com.contabilidad.paymentproof.controller;

import com.contabilidad.paymentproof.dto.PaymentProofResponse;
import com.contabilidad.paymentproof.service.PaymentProofService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/proofs")
@RequiredArgsConstructor
public class PaymentProofController {

    private final PaymentProofService service;

    @PostMapping
    public ResponseEntity<?> subirComprobante(
            @RequestParam("archivo") MultipartFile archivo,
            @RequestParam("facturaId") Long facturaId,
            @RequestParam("clienteId") Long clienteId) {
        try {
            PaymentProofResponse response = service.subirComprobante(archivo, facturaId, clienteId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/pendientes")
    public ResponseEntity<List<PaymentProofResponse>> listarPendientes() {
        return ResponseEntity.ok(service.listarPendientes());
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<PaymentProofResponse>> listarPorCliente(@PathVariable Long clienteId) {
        return ResponseEntity.ok(service.listarPorCliente(clienteId));
    }

    @PutMapping("/{id}/aprobar")
    public ResponseEntity<PaymentProofResponse> aprobar(@PathVariable Long id) {
        return ResponseEntity.ok(service.aprobarComprobante(id));
    }

    @PutMapping("/{id}/rechazar")
    public ResponseEntity<PaymentProofResponse> rechazar(@PathVariable Long id, @RequestParam String comentario) {
        return ResponseEntity.ok(service.rechazarComprobante(id, comentario));
    }
}
