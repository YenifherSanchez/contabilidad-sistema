package com.contabilidad.notification.controller;

import com.contabilidad.notification.dto.DebtCreatedEventDTO;
import com.contabilidad.notification.dto.PaymentRegisteredEventDTO;
import com.contabilidad.notification.service.NotificationAuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {

    private final NotificationAuditService notificationAuditService;

    @PostMapping("/deuda")
    public ResponseEntity<String> testDeudaCreada() {
        DebtCreatedEventDTO event = new DebtCreatedEventDTO();
        event.setDeudaId(1L);
        event.setClienteId(1L);
        event.setMonto(BigDecimal.valueOf(1000));
        event.setFechaVencimiento(LocalDate.now().plusDays(30));
        event.setDescripcion("Deuda de prueba");
        notificationAuditService.procesarDeudaCreada(event);
        return ResponseEntity.ok("Evento de deuda procesado");
    }

    @PostMapping("/pago")
    public ResponseEntity<String> testPagoRegistrado() {
        PaymentRegisteredEventDTO event = new PaymentRegisteredEventDTO();
        event.setPagoId(1L);
        event.setClienteId(1L);
        event.setMonto(BigDecimal.valueOf(500));
        event.setFechaPago(LocalDate.now());
        event.setMetodo("TRANSFERENCIA");
        notificationAuditService.procesarPagoRegistrado(event);
        return ResponseEntity.ok("Evento de pago procesado");
    }
}