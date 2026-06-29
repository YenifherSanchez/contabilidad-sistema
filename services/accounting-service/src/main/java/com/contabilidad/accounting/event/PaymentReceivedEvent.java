package com.contabilidad.accounting.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentReceivedEvent {
    private Long facturaId;
    private BigDecimal monto;
    private String metodoPago;
}