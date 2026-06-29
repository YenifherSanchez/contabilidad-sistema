package com.contabilidad.billing.dto;

import lombok.Data;

@Data
public class ItemFacturaRequest {
    private String descripcion;
    private Integer cantidad;
    private Double precioUnitario;
}