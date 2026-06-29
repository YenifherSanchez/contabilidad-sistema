package com.contabilidad.accounting.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.contabilidad.accounting.entity.CuentaContable;

public interface CuentaContableRepository extends JpaRepository<CuentaContable, String> {
}
