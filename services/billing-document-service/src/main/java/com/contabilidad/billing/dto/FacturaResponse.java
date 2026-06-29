package com.contabilidad.billing.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FacturaResponse {
    private Long id;
    private Long deudaId;
    private Long clienteId; // ← NUEVO

    private String numeroFactura;
    private LocalDate fechaEmision;
    private Double monto;
    private Double subTotal;
    private Double igv;
    private Double total;
    private String estado;
    private String rutaArchivo;
}