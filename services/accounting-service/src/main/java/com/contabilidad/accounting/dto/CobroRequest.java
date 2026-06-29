package com.contabilidad.accounting.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CobroRequest {
    private Long facturaId;
    private BigDecimal monto;
    private String metodoPago; // EFECTIVO, TRANSFERENCIA, TARJETA, CHEQUE, OTRO
    private LocalDate fechaCobro;
    private String referencia;
}