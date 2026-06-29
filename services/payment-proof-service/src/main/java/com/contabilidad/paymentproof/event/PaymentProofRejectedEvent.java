package com.contabilidad.paymentproof.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProofRejectedEvent {
    private Long proofId;
    private Long facturaId;
    private Long clienteId;
    private String motivo;
}