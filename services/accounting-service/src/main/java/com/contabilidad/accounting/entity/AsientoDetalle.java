package com.contabilidad.accounting.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "asiento_detalle")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AsientoDetalle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long asientoId;
    private String cuentaCodigo;
    private BigDecimal debe;
    private BigDecimal haber;
    private String descripcion;
}