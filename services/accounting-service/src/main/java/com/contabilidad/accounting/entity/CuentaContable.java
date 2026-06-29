package com.contabilidad.accounting.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cuentas_contables")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CuentaContable {
    @Id
    private String codigo;
    private String nombre;
}