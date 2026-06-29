package com.contabilidad.customer.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ClienteResponse {
    private Long id;
    private String ruc;
    private String razonSocial;
    private String nombreComercial;
    private String email;
    private String telefono;
    private String direccion;
    private String direccionFiscal;
    private String emailFactura;
    private Long contadorId;
    private Long userId;
    private Boolean activo;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}