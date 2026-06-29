package com.contabilidad.accounting.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceCreatedEvent {
    private Long facturaId;
    private Long clienteId;
    private BigDecimal subTotal;
    private BigDecimal igv;
    private BigDecimal total;
    private LocalDate fechaEmision;
    private String numeroFactura; // serie + número
}