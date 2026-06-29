package com.contabilidad.paymentproof.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CobroRequest {
    private Long facturaId;
    private BigDecimal monto;
    private String metodoPago;
}
