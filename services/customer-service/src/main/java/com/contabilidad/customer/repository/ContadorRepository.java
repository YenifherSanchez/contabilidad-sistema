package com.contabilidad.customer.repository;

import com.contabilidad.customer.entity.Contador;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ContadorRepository extends JpaRepository<Contador, Long> {
    Optional<Contador> findByUserId(Long userId);
    Optional<Contador> findByEmail(String email);
}