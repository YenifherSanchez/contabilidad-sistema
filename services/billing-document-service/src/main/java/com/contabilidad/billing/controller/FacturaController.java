package com.contabilidad.billing.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.contabilidad.billing.client.CustomerClient;
import com.contabilidad.billing.dto.CustomerResponse;
import com.contabilidad.billing.dto.FacturaRequest;
import com.contabilidad.billing.dto.FacturaResponse;
import com.contabilidad.billing.dto.GenerarFacturaRequest;
import com.contabilidad.billing.service.FacturaService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/facturas")
@RequiredArgsConstructor
public class FacturaController {

    private final FacturaService facturaService;
    private final CustomerClient customerClient; // ← inyectado correctamente
    private static final Logger log = LoggerFactory.getLogger(FacturaController.class);

    // ✅ Endpoint para listar facturas por clienteId, con control de acceso

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR','USUARIO','INTERNAL')")
    public ResponseEntity<?> listarFacturas(
            @RequestParam(required = false) Long clienteId,
            Authentication auth) {

        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        Long userId = (Long) auth.getPrincipal();
        String token = (String) auth.getCredentials(); // ✅ OBTENER TOKEN

        // ✅ ADMIN y CONTADOR pueden ver todo
        if ("ADMIN".equals(rol) || "CONTADOR".equals(rol)) {
            if (clienteId != null && clienteId > 0) {
                return ResponseEntity.ok(facturaService.listarFacturasPorCliente(clienteId));
            }
            return ResponseEntity.ok(facturaService.listarTodasFacturas());
        }

        // ✅ USUARIO solo puede ver sus propias facturas
        if ("USUARIO".equals(rol)) {
            // ✅ PASAR EL TOKEN CORRECTAMENTE
            CustomerResponse cliente = customerClient.getClienteByUserId(userId, "Bearer " + token);
            if (cliente == null) {
                return ResponseEntity.status(403).body("No tienes un cliente asociado");
            }

            if (clienteId == null || clienteId <= 0) {
                clienteId = cliente.getId();
            }

            if (!cliente.getId().equals(clienteId)) {
                return ResponseEntity.status(403).body("No autorizado para ver estas facturas");
            }

            return ResponseEntity.ok(facturaService.listarFacturasPorCliente(clienteId));
        }

        return ResponseEntity.status(403).build();
    }

    // Los demás endpoints se mantienen como los tienes, solo añade @PreAuthorize
    // donde corresponda:

    @PostMapping
    public ResponseEntity<?> subirFactura(
            @RequestParam Long deudaId,
            @RequestPart("archivo") MultipartFile archivo,
            @RequestParam String numeroFactura,
            @RequestParam Double monto) {
        try {
            FacturaRequest request = new FacturaRequest();
            request.setDeudaId(deudaId);
            request.setArchivo(archivo);
            request.setNumeroFactura(numeroFactura);
            request.setMonto(monto);
            FacturaResponse response = facturaService.guardarFactura(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/{id}/descargar")
    public ResponseEntity<byte[]> descargarFactura(@PathVariable Long id) {
        try {
            var resource = facturaService.descargarFactura(id);
            byte[] contenido = resource.getContentAsByteArray();
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=factura_" + id + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(contenido);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacturaResponse> obtenerFactura(@PathVariable Long id) {
        return ResponseEntity.ok(facturaService.obtenerFactura(id));
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<Void> actualizarEstado(@PathVariable Long id, @RequestParam String estado) {
        facturaService.actualizarEstadoFactura(id, estado);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/generar")
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')") // solo contador o admin
    // pueden generar factura
    public ResponseEntity<?> generarFactura(@RequestBody GenerarFacturaRequest request) {
        try {
            FacturaResponse response = facturaService.generarFacturaDesdeDatos(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al generar factura: " + e.getMessage());
        }
    }
}