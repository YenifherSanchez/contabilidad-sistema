package com.contabilidad.accounting.event;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRegisteredEvent {
    private Long pagoId;
    private Long clienteId;
    private BigDecimal monto;
    private LocalDate fechaPago;
    private String metodo;
}