package com.contabilidad.billing.repository;


import com.contabilidad.billing.entity.Factura;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FacturaRepository extends JpaRepository<Factura, Long> {
    List<Factura> findByDeudaId(Long deudaId);
    List<Factura> findByClienteId(Long clienteId);
}