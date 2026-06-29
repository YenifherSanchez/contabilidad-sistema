package com.contabilidad.accounting.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class SaldoResponse {
    private Long clienteId;
    private BigDecimal saldoPendienteTotal;
}