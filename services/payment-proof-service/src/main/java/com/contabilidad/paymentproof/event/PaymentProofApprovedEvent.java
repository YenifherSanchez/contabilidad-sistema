package com.contabilidad.paymentproof.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProofApprovedEvent {
    private Long proofId;
    private Long facturaId;
    private Long clienteId;
}