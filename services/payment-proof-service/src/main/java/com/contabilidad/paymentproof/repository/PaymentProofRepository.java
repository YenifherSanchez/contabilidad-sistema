package com.contabilidad.paymentproof.repository;

import com.contabilidad.paymentproof.entity.PaymentProof;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentProofRepository extends JpaRepository<PaymentProof, Long> {
    List<PaymentProof> findByClienteId(Long clienteId);
    List<PaymentProof> findByEstado(PaymentProof.Estado estado);
    List<PaymentProof> findByFacturaId(Long facturaId);
}
