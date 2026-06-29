package com.contabilidad.customer.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import  lombok.AllArgsConstructor;
import java.util.List;

@Entity
@Table(name = "contadores")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Contador {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nombre;
    private String email;
    private String telefono;
    private Long userId; // ID del usuario en auth-service (para login)
    @OneToMany(mappedBy = "contador", cascade = CascadeType.ALL)
    @JsonManagedReference
    private List<Cliente> clientes;
}