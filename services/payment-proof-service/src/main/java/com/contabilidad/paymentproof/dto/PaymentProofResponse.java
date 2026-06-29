package com.contabilidad.paymentproof.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProofResponse {
    private Long id;
    private Long clienteId;
    private Long facturaId;
    private String rutaArchivo;
    private LocalDateTime fechaSubida;
    private String estado;
    private String comentario;
}
