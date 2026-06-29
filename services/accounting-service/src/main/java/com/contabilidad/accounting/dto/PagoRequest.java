package com.contabilidad.accounting.dto;


import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PagoRequest {
    private Long clienteId;
    private BigDecimal monto;
    private LocalDate fechaPago;
    private String metodo;
    private String referencia;
    private List<Long> deudasIds; // IDs de las deudas a las que aplicar el pago (opcional, si null se aplica a la más antigua)
}