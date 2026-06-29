package com.contabilidad.billing.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class FacturaRequest {
    private Long deudaId;
    private MultipartFile archivo;
    private String numeroFactura;
    private Double monto;
}