package com.contabilidad.notification.dto;

import lombok.Data;

@Data
public class CustomerResponse {
    private Long id;
    private String nombre;
    private String email;
    private String ruc;
    private String razonSocial;
    private String emailFactura;
}