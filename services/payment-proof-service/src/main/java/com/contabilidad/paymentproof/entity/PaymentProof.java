package com.contabilidad.paymentproof.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_proofs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProof {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long clienteId;
    private Long facturaId;
    private String rutaArchivo;
    private LocalDateTime fechaSubida;
    @Enumerated(EnumType.STRING)
    private Estado estado;
    private String comentario;

    public enum Estado {
        PENDIENTE, APROBADO, RECHAZADO
    }
}
