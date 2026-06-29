package com.contabilidad.paymentproof.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProofUploadedEvent {
    private Long proofId;
    private Long clienteId;
    private Long facturaId;
    private LocalDateTime fechaSubida;
}