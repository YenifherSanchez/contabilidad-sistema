package com.contabilidad.customer.repository;

import com.contabilidad.customer.entity.Cliente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    Optional<Cliente> findByRuc(String ruc);

    Optional<Cliente> findByUserId(Long userId);

    Optional<Cliente> findByEmail(String email);

    @Query("SELECT c FROM Cliente c WHERE " +
           "(:ruc IS NULL OR c.ruc LIKE CONCAT('%', :ruc, '%')) AND " +
           "(:razonSocial IS NULL OR c.razonSocial LIKE CONCAT('%', :razonSocial, '%')) AND " +
           "(:email IS NULL OR c.email LIKE CONCAT('%', :email, '%')) AND " +
           "c.activo = true")
    Page<Cliente> findAllWithFilters(@Param("ruc") String ruc,
                                      @Param("razonSocial") String razonSocial,
                                      @Param("email") String email,
                                      Pageable pageable);

    @Modifying
    @Query("UPDATE Cliente c SET c.activo = false WHERE c.id = :id")
    void softDelete(@Param("id") Long id);
}