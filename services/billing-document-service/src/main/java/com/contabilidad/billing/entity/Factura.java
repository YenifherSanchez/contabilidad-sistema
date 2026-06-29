package com.contabilidad.billing.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "facturas")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Factura {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long deudaId;                // se mantiene por compatibilidad (puede quedar en null si no aplica)
    private Long clienteId;              // nuevo: para saber a qué cliente pertenece

    private String rutaArchivo;          // ruta en MinIO (bucket/nombre)
    private String numeroFactura;
    private LocalDate fechaEmision;

    private Double subTotal;            // nuevo
    private Double igv;                 // nuevo (18% del subTotal)
    private Double total;               // nuevo (subTotal + igv)

    private Double monto;               // lo conservamos, aunque puede ser igual a total
    private String estado;              // "PENDIENTE" o "PAGADA" (para actualización)
}