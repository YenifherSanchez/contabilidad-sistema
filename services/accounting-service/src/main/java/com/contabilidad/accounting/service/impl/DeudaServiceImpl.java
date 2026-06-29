package com.contabilidad.accounting.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.contabilidad.accounting.client.CustomerClient;
import com.contabilidad.accounting.dto.DeudaRequest;
import com.contabilidad.accounting.dto.DeudaResponse;
import com.contabilidad.accounting.dto.PagoRequest;
import com.contabilidad.accounting.dto.PagoResponse;
import com.contabilidad.accounting.dto.SaldoResponse;
import com.contabilidad.accounting.entity.Deuda;
import com.contabilidad.accounting.entity.MovimientoContable;
import com.contabilidad.accounting.entity.Pago;
import com.contabilidad.accounting.entity.PagoDeuda;
import com.contabilidad.accounting.event.DebtCreatedEvent;
import com.contabilidad.accounting.event.PaymentRegisteredEvent;
import com.contabilidad.accounting.repository.DeudaRepository;
import com.contabilidad.accounting.repository.MovimientoContableRepository;
import com.contabilidad.accounting.repository.PagoDeudaRepository;
import com.contabilidad.accounting.repository.PagoRepository;
import com.contabilidad.accounting.service.DeudaService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeudaServiceImpl implements DeudaService {

    private static final Logger log = LoggerFactory.getLogger(DeudaServiceImpl.class);

    private final DeudaRepository deudaRepository;
    private final PagoRepository pagoRepository;
    private final PagoDeudaRepository pagoDeudaRepository;
    private final MovimientoContableRepository movimientoRepository;
    private final CustomerClient customerClient;
    private final RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.exchange.accounting}")
    private String exchange;

    @Override
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackRegistrarDeuda")
    public DeudaResponse registrarDeuda(DeudaRequest request) {
        // 1. Validar cliente (llamada real)
        ResponseEntity<?> response = customerClient.getCliente(request.getClienteId());
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Cliente no encontrado");
        }

        // 2. Crear deuda
        Deuda deuda = new Deuda();
        deuda.setClienteId(request.getClienteId());
        deuda.setMontoOriginal(request.getMontoOriginal());
        deuda.setSaldoPendiente(request.getMontoOriginal());
        deuda.setFechaEmision(request.getFechaEmision());
        deuda.setFechaVencimiento(request.getFechaVencimiento());
        deuda.setDescripcion(request.getDescripcion());
        deuda.setEstado("PENDIENTE");
        deuda = deudaRepository.save(deuda);

        // 3. Movimiento contable
        MovimientoContable movimiento = new MovimientoContable();
        movimiento.setTipo("DEUDA");
        movimiento.setEntidadId(deuda.getId());
        movimiento.setMonto(deuda.getMontoOriginal());
        movimiento.setFecha(LocalDateTime.now());
        movimiento.setDescripcion("Registro de deuda #" + deuda.getId());
        movimientoRepository.save(movimiento);

        // 4. Publicar evento (opcional, si falla no debe romper el flujo)
        try {
            DebtCreatedEvent event = new DebtCreatedEvent(
                    deuda.getId(),
                    deuda.getClienteId(),
                    deuda.getMontoOriginal(),
                    deuda.getFechaVencimiento(),
                    deuda.getDescripcion()
            );
            rabbitTemplate.convertAndSend("notifications.queue", event);
            log.info("Evento debt.created enviado a la cola notifications.queue para deuda id: {}", deuda.getId());
        } catch (Exception e) {
            log.error("Error al publicar evento: {}", e.getMessage());
        }

        return new DeudaResponse(
                deuda.getId(),
                deuda.getClienteId(),
                deuda.getMontoOriginal(),
                deuda.getSaldoPendiente(),
                deuda.getFechaEmision(),
                deuda.getFechaVencimiento(),
                deuda.getDescripcion(),
                deuda.getEstado()
        );
    }

    // ✅ Firma correcta: mismo tipo de retorno que el método principal
    public DeudaResponse fallbackRegistrarDeuda(DeudaRequest request, Throwable t) {
        log.error("🔴 CIRCUIT BREAKER ACTIVADO para cliente {}. Causa: {}",
                request.getClienteId(), t.getMessage());
        throw new RuntimeException("El servicio de clientes no está disponible. Intente más tarde.");
    }

    @Override
    @Transactional
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackRegistrarPago")
    public PagoResponse registrarPago(PagoRequest request) {
        ResponseEntity<?> response = customerClient.getCliente(request.getClienteId());
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Cliente no encontrado");
        }

        List<Deuda> deudasPendientes = deudaRepository.findByClienteIdAndEstado(request.getClienteId(), "PENDIENTE");
        deudasPendientes.sort(Comparator.comparing(Deuda::getFechaEmision));

        List<Long> deudasIds = request.getDeudasIds();
        if (deudasIds == null || deudasIds.isEmpty()) {
            deudasIds = deudasPendientes.stream().map(Deuda::getId).collect(Collectors.toList());
        }

        BigDecimal montoRestante = request.getMonto();
        List<Long> deudasAfectadas = new ArrayList<>();

        for (Long deudaId : deudasIds) {
            Deuda deuda = deudaRepository.findById(deudaId)
                    .orElseThrow(() -> new RuntimeException("Deuda no encontrada: " + deudaId));
            if (!deuda.getClienteId().equals(request.getClienteId())) {
                throw new RuntimeException("La deuda no pertenece al cliente");
            }
            if (deuda.getEstado().equals("PAGADA")) {
                continue;
            }

            BigDecimal saldo = deuda.getSaldoPendiente();
            BigDecimal aplicar = montoRestante.min(saldo);
            montoRestante = montoRestante.subtract(aplicar);
            deuda.setSaldoPendiente(saldo.subtract(aplicar));
            if (deuda.getSaldoPendiente().compareTo(BigDecimal.ZERO) == 0) {
                deuda.setEstado("PAGADA");
            }
            deudaRepository.save(deuda);

            PagoDeuda pagoDeuda = new PagoDeuda();
            pagoDeuda.setPagoId(null);
            pagoDeuda.setDeudaId(deudaId);
            pagoDeuda.setMontoAplicado(aplicar);
            pagoDeuda = pagoDeudaRepository.save(pagoDeuda);
            deudasAfectadas.add(deudaId);

            MovimientoContable movimiento = new MovimientoContable();
            movimiento.setTipo("PAGO_APLICADO");
            movimiento.setEntidadId(deudaId);
            movimiento.setMonto(aplicar);
            movimiento.setFecha(LocalDateTime.now());
            movimiento.setDescripcion("Aplicación de pago a deuda #" + deudaId);
            movimientoRepository.save(movimiento);

            if (montoRestante.compareTo(BigDecimal.ZERO) == 0) {
                break;
            }
        }

        if (montoRestante.compareTo(BigDecimal.ZERO) > 0) {
            throw new RuntimeException("El monto del pago excede el total de las deudas pendientes");
        }

        Pago pago = new Pago();
        pago.setClienteId(request.getClienteId());
        pago.setMonto(request.getMonto());
        pago.setFechaPago(request.getFechaPago());
        pago.setMetodo(request.getMetodo());
        pago.setReferencia(request.getReferencia());
        pago = pagoRepository.save(pago);

        for (Long deudaId : deudasAfectadas) {
            PagoDeuda pd = pagoDeudaRepository.findByDeudaIdAndPagoIdIsNull(deudaId).orElseThrow();
            pd.setPagoId(pago.getId());
            pagoDeudaRepository.save(pd);
        }

        MovimientoContable movimientoPago = new MovimientoContable();
        movimientoPago.setTipo("PAGO_RECIBIDO");
        movimientoPago.setEntidadId(pago.getId());
        movimientoPago.setMonto(pago.getMonto());
        movimientoPago.setFecha(LocalDateTime.now());
        movimientoPago.setDescripcion("Registro de pago #" + pago.getId());
        movimientoRepository.save(movimientoPago);

        PaymentRegisteredEvent event = new PaymentRegisteredEvent(
                pago.getId(), pago.getClienteId(), pago.getMonto(),
                pago.getFechaPago(), pago.getMetodo()
        );
        // ✅ CORREGIDO: usar exchange + routing key
        rabbitTemplate.convertAndSend(exchange, "payment.registered", event);
        log.info("Evento payment.registered enviado al exchange '{}' para pago id: {}", exchange, pago.getId());

        BigDecimal nuevoSaldo = calcularSaldoTotalCliente(request.getClienteId());
        return new PagoResponse(pago.getId(), pago.getMonto(), deudasAfectadas, nuevoSaldo);
    }

    public PagoResponse fallbackRegistrarPago(PagoRequest request, Throwable t) {
        log.error("🔴 CIRCUIT BREAKER ACTIVADO para pago cliente {}. Causa: {}",
                request.getClienteId(), t.getMessage());
        throw new RuntimeException("El servicio de clientes no está disponible. Intente más tarde.");
    }

    @Override
    public SaldoResponse obtenerSaldoCliente(Long clienteId) {
        return new SaldoResponse(clienteId, calcularSaldoTotalCliente(clienteId));
    }

    @Override
    public List<DeudaResponse> listarDeudasPorCliente(Long clienteId) {
        return deudaRepository.findByClienteId(clienteId).stream()
                .map(d -> new DeudaResponse(
                d.getId(), d.getClienteId(), d.getMontoOriginal(),
                d.getSaldoPendiente(), d.getFechaEmision(),
                d.getFechaVencimiento(), d.getDescripcion(), d.getEstado()
        ))
                .collect(Collectors.toList());
    }

    private BigDecimal calcularSaldoTotalCliente(Long clienteId) {
        return deudaRepository.findByClienteId(clienteId).stream()
                .map(Deuda::getSaldoPendiente)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
