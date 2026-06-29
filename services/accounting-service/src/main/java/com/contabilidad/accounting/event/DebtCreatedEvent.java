package com.contabilidad.accounting.event;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DebtCreatedEvent {
    private Long deudaId;
    private Long clienteId;
    private BigDecimal monto;
    private LocalDate fechaVencimiento;
    private String descripcion;
}