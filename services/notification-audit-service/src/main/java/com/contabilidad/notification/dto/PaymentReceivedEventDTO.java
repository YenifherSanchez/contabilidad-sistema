package com.contabilidad.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentReceivedEventDTO {
    private Long facturaId;
    private BigDecimal monto;
    private String metodoPago;
}