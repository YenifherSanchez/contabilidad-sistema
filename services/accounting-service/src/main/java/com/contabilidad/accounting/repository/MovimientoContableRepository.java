package com.contabilidad.accounting.repository;

import com.contabilidad.accounting.entity.MovimientoContable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimientoContableRepository extends JpaRepository<MovimientoContable, Long> {}

