package com.contabilidad.billing.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceCreatedEvent {
    private Long facturaId;
    private Long clienteId;
    private Double subtotal;
    private Double igv;
    private Double total;
    private LocalDate fechaEmision;
    private String numeroFactura;
}