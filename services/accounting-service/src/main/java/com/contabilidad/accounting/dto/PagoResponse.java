package com.contabilidad.accounting.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@AllArgsConstructor
public class PagoResponse {
    private Long pagoId;
    private BigDecimal monto;
    private List<Long> deudasAfectadas;
    private BigDecimal saldoRestanteCliente;
}