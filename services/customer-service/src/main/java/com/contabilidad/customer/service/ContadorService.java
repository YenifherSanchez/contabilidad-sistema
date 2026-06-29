package com.contabilidad.customer.service;

import com.contabilidad.customer.entity.Contador;

import java.util.List;
import java.util.Optional;

public interface ContadorService {
    Contador createContador(Contador contador);
    List<Contador> getAllContadores();
    Optional<Contador> getContadorById(Long id);
}