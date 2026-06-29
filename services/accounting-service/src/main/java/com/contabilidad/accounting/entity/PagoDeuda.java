package com.contabilidad.accounting.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "pago_deuda")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PagoDeuda {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long pagoId;
    private Long deudaId;
    private BigDecimal montoAplicado;
}
