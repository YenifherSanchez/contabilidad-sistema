package com.contabilidad.clientportal.controller;

import com.contabilidad.clientportal.client.BillingClient;
import com.contabilidad.clientportal.client.CustomerClient;
import com.contabilidad.clientportal.client.PaymentProofClient;
import com.contabilidad.clientportal.dto.CustomerResponse;
import com.contabilidad.clientportal.dto.FacturaResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/portal")
@RequiredArgsConstructor
public class PortalController {

    private final BillingClient billingClient;
    private final CustomerClient customerClient;
    private final PaymentProofClient paymentProofClient;

    @GetMapping("/facturas")
    public ResponseEntity<List<FacturaResponse>> misFacturas(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        CustomerResponse cliente = customerClient.getClienteByUserId(userId);
        if (cliente == null) {
            return ResponseEntity.ok(List.of());
        }
        Long clienteId = cliente.getId();
        return ResponseEntity.ok(billingClient.listarFacturas(clienteId));
    }

    @GetMapping("/facturas/{id}")
    public ResponseEntity<FacturaResponse> detalleFactura(@PathVariable Long id) {
        return ResponseEntity.ok(billingClient.obtenerFactura(id));
    }

    @GetMapping("/me")
    public ResponseEntity<CustomerResponse> miPerfil(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        CustomerResponse cliente = customerClient.getClienteByUserId(userId);
        if (cliente == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(cliente);
    }

    @PostMapping("/comprobantes")
    public ResponseEntity<String> subirComprobante(
            @RequestPart("archivo") MultipartFile archivo,
            @RequestParam("facturaId") Long facturaId,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        CustomerResponse cliente = customerClient.getClienteByUserId(userId);
        if (cliente == null) {
            return ResponseEntity.badRequest().body("No se encontró el cliente asociado");
        }
        paymentProofClient.subirComprobante(archivo, facturaId, cliente.getId());
        return ResponseEntity.ok("Comprobante enviado correctamente");
    }
}