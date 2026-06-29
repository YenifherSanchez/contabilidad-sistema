package com.contabilidad.billing.dto;

import lombok.Data;

@Data
public class CustomerResponse {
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
}