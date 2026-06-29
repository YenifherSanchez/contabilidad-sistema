package com.contabilidad.billing.dto;

import lombok.Data;
import java.util.List;

@Data
public class GenerarFacturaRequest {
    private Long clienteId;
    private List<ItemFacturaRequest> items;
    private String numeroFactura; // opcional, si no se manda se autogenera
}