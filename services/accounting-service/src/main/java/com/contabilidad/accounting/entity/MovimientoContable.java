package com.contabilidad.accounting.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "movimientos_contables")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoContable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String tipo; // DEUDA, PAGO, AJUSTE
    private Long entidadId; // ID de la deuda o pago relacionado
    private BigDecimal monto;
    private LocalDateTime fecha;
    private String descripcion;
}