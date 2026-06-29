package com.contabilidad.accounting.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class DeudaRequest {
    private Long clienteId;
    private BigDecimal montoOriginal;
    private LocalDate fechaEmision;
    private LocalDate fechaVencimiento;
    private String descripcion;
}