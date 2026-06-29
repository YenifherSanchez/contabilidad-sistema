package com.contabilidad.accounting.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "cobros")
@Data
public class Cobro {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "factura_id", nullable = false)
    private Long facturaId;

    @Column(name = "monto", nullable = false)
    private BigDecimal monto;

    @Column(name = "fecha_cobro", nullable = false)
    private LocalDate fechaCobro;

    @Column(name = "metodo_pago", nullable = false)
    private String metodoPago;

    @Column(name = "referencia")
    private String referencia;

    @Column(name = "estado")
    private String estado = "COMPLETADO";

    @Column(name = "created_at")
    private LocalDate createdAt = LocalDate.now();
}