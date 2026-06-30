package com.contabilidad.paymentproof.controller;

import com.contabilidad.paymentproof.dto.PaymentProofResponse;
import com.contabilidad.paymentproof.dto.RejectProofRequest;
import com.contabilidad.paymentproof.service.PaymentProofService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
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
    public ResponseEntity<PaymentProofResponse> rechazar(
            @PathVariable Long id,
            @RequestParam(required = false) String comentario,
            @RequestBody(required = false) RejectProofRequest body) {
        String motivo = comentario;
        if ((motivo == null || motivo.isBlank()) && body != null && body.comentario() != null) {
            motivo = body.comentario();
        }
        if (motivo == null || motivo.isBlank()) {
            motivo = "Rechazado por el contador";
        }
        return ResponseEntity.ok(service.rechazarComprobante(id, motivo.trim()));
    }

    @GetMapping({"/descargar/{id}", "/{id}/descargar"})
    public ResponseEntity<byte[]> descargar(@PathVariable Long id) {
        try {
            byte[] contenido = service.descargarComprobante(id);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=comprobante_" + id + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(contenido);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
