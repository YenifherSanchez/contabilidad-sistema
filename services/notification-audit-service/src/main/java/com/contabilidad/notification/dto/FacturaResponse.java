package com.contabilidad.notification.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class FacturaResponse {
    private Long id;
    private Long deudaId;
    private Long clienteId;
    private String numeroFactura;
    private LocalDate fechaEmision;
    private Double monto;
    private Double subTotal;
    private Double igv;
    private Double total;
    private String estado;
    private String rutaArchivo;
}