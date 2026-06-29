package com.contabilidad.accounting.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CobroResponse {
    private Long id;
    private Long facturaId;
    private String facturaNumero;
    private Long clienteId;
    private String clienteNombre;
    private BigDecimal monto;
    private LocalDate fechaCobro;
    private String metodoPago;
    private String referencia;
    private String estado;
}