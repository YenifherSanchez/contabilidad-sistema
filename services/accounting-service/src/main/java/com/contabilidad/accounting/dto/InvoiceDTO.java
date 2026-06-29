package com.contabilidad.accounting.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class InvoiceDTO {
    private Long id;
    private String numeroFactura;  // serie + número
    private BigDecimal total;
    private BigDecimal subTotal;
    private BigDecimal igv;
    private LocalDate fechaEmision;
    private String estado;
}