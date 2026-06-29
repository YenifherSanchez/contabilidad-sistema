package com.contabilidad.notification.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRegisteredEventDTO {
    private Long pagoId;
    private Long clienteId;
    private BigDecimal monto;
    private LocalDate fechaPago;
    private String metodo;
}