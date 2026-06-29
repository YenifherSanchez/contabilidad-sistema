package com.contabilidad.accounting.repository;

import com.contabilidad.accounting.entity.Deuda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeudaRepository extends JpaRepository<Deuda, Long> {
    List<Deuda> findByClienteId(Long clienteId);
    List<Deuda> findByClienteIdAndEstado(Long clienteId, String estado);
}