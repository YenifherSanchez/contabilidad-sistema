package com.contabilidad.notification.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "auditoria")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Auditoria {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String accion;       // "DEUDA_CREADA", "PAGO_REGISTRADO"
    private String entidad;      // "DEUDA", "PAGO"
    private Long entidadId;
    private String usuario;      // email del usuario que realizó la acción (puede venir del token o del evento)
    private LocalDateTime fecha;
    private String detalles;
}