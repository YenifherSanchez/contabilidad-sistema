package com.contabilidad.accounting.repository;

import com.contabilidad.accounting.entity.PagoDeuda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PagoDeudaRepository extends JpaRepository<PagoDeuda, Long> {
    Optional<PagoDeuda> findByDeudaIdAndPagoIdIsNull(Long deudaId);
}
