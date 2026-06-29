package com.contabilidad.notification.service.impl;

import com.contabilidad.notification.client.BillingClient;
import com.contabilidad.notification.client.CustomerClient;
import com.contabilidad.notification.dto.*;
import com.contabilidad.notification.entity.Auditoria;
import com.contabilidad.notification.repository.AuditoriaRepository;
import com.contabilidad.notification.service.NotificationAuditService;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationAuditServiceImpl implements NotificationAuditService {

    private final AuditoriaRepository auditoriaRepository;
    private final CustomerClient customerClient;
    private final BillingClient billingClient;

    @Autowired(required = false)
    private JavaMailSender mailSender;  // nullable

    // Métodos previos (sin cambios de lógica interna, solo se mantienen)
    @Override
    @Transactional
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackProcesarDeuda")
    public void procesarDeudaCreada(DebtCreatedEventDTO event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("DEUDA_CREADA");
        auditoria.setEntidad("DEUDA");
        auditoria.setEntidadId(event.getDeudaId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles(String.format("Monto: %.2f, Vencimiento: %s", event.getMonto(), event.getFechaVencimiento()));
        auditoriaRepository.save(auditoria);

        // Envío de correo (si hay mailSender)
        if (mailSender != null) {
            try {
                CustomerResponse cliente = customerClient.getClienteByUserId(event.getClienteId());
                String email = cliente.getEmailFactura() != null ? cliente.getEmailFactura() : cliente.getEmail();
                if (email != null) {
                    SimpleMailMessage msg = new SimpleMailMessage();
                    msg.setTo(email);
                    msg.setSubject("Nueva deuda registrada");
                    msg.setText(String.format("Se ha registrado una deuda por $%.2f con vencimiento el %s.", event.getMonto(), event.getFechaVencimiento()));
                    mailSender.send(msg);
                    log.info("Correo de deuda enviado a {}", email);
                }
            } catch (Exception e) {
                log.error("No se pudo enviar correo de deuda: {}", e.getMessage());
            }
        } else {
            log.warn("JavaMailSender no disponible, no se enviará correo de deuda.");
        }
    }

    public void fallbackProcesarDeuda(DebtCreatedEventDTO event, Throwable t) {
        log.error("Fallback deuda {}: {}", event.getDeudaId(), t.getMessage());
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("DEUDA_CREADA_FALLBACK");
        auditoria.setEntidad("DEUDA");
        auditoria.setEntidadId(event.getDeudaId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("No se pudo notificar al cliente");
        auditoriaRepository.save(auditoria);
    }



    @Override
    @Transactional
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackProcesarPago")
    public void procesarPagoRegistrado(PaymentRegisteredEventDTO event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("PAGO_REGISTRADO");
        auditoria.setEntidad("PAGO");
        auditoria.setEntidadId(event.getPagoId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles(String.format("Monto: %.2f, Método: %s", event.getMonto(), event.getMetodo()));
        auditoriaRepository.save(auditoria);

        if (mailSender != null) {
            try {
                CustomerResponse cliente = customerClient.getClienteByUserId(event.getClienteId());
                String email = cliente.getEmailFactura() != null ? cliente.getEmailFactura() : cliente.getEmail();
                if (email != null) {
                    SimpleMailMessage msg = new SimpleMailMessage();
                    msg.setTo(email);
                    msg.setSubject("Pago registrado");
                    msg.setText(String.format("Se ha registrado un pago de $%.2f.", event.getMonto()));
                    mailSender.send(msg);
                    log.info("Correo de pago enviado a {}", email);
                }
            } catch (Exception e) {
                log.error("Error enviando correo de pago: {}", e.getMessage());
            }
        }
    }

    public void fallbackProcesarPago(PaymentRegisteredEventDTO event, Throwable t) {
        log.error("Fallback pago {}: {}", event.getPagoId(), t.getMessage());
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("PAGO_REGISTRADO_FALLBACK");
        auditoria.setEntidad("PAGO");
        auditoria.setEntidadId(event.getPagoId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("No se pudo notificar al cliente");
        auditoriaRepository.save(auditoria);
    }

    // NUEVO MÉTODO para payment.received
    @Override
    @Transactional
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackProcesarPagoRecibido")
    public void procesarPagoRecibido(PaymentReceivedEventDTO event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("PAGO_RECIBIDO");
        auditoria.setEntidad("FACTURA");
        auditoria.setEntidadId(event.getFacturaId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles(String.format("Monto: %.2f, Método: %s", event.getMonto(), event.getMetodoPago()));
        auditoriaRepository.save(auditoria);

        if (mailSender != null) {
            try {
                // Obtener factura desde billing
                FacturaResponse factura = billingClient.obtenerFactura(event.getFacturaId());
                Long clienteId = factura.getClienteId();
                if (clienteId != null) {
                    CustomerResponse cliente = customerClient.getClienteByUserId(clienteId);
                    String email = cliente.getEmailFactura() != null ? cliente.getEmailFactura() : cliente.getEmail();
                    if (email != null) {
                        SimpleMailMessage msg = new SimpleMailMessage();
                        msg.setTo(email);
                        msg.setSubject("Cobro recibido - Factura #" + event.getFacturaId());
                        msg.setText(String.format(
                                "Estimado/a %s,\n\nSe ha registrado el pago de $%.2f mediante %s para su factura N° %s.\nGracias por su confianza.",
                                cliente.getRazonSocial(), event.getMonto(), event.getMetodoPago(), factura.getNumeroFactura()
                        ));
                        mailSender.send(msg);
                        log.info("Correo de cobro enviado a {}", email);
                    }
                } else {
                    log.warn("Factura {} no tiene cliente asociado, no se puede enviar correo.", event.getFacturaId());
                }
            } catch (Exception e) {
                log.error("Error al procesar envío de correo de cobro: {}", e.getMessage());
            }
        } else {
            log.info("MailSender no disponible. Se omite envío de correo para factura {}", event.getFacturaId());
        }
    }

    public void fallbackProcesarPagoRecibido(PaymentReceivedEventDTO event, Throwable t) {
        log.error("Fallback para pago recibido factura {}: {}", event.getFacturaId(), t.getMessage());
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("PAGO_RECIBIDO_FALLBACK");
        auditoria.setEntidad("FACTURA");
        auditoria.setEntidadId(event.getFacturaId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("No se pudo notificar al cliente");
        auditoriaRepository.save(auditoria);
    }

    @Override
    @Transactional
    public void procesarComprobanteSubido(PaymentProofUploadedEvent event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("COMPROBANTE_SUBIDO");
        auditoria.setEntidad("PAYMENT_PROOF");
        auditoria.setEntidadId(event.getProofId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("Cliente " + event.getClienteId() + " subió comprobante para factura " + event.getFacturaId());
        auditoriaRepository.save(auditoria);
        log.info("Comprobante subido registrado en auditoría");
    }

    @Override
    @Transactional
    public void procesarComprobanteAprobado(PaymentProofApprovedEvent event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("COMPROBANTE_APROBADO");
        auditoria.setEntidad("PAYMENT_PROOF");
        auditoria.setEntidadId(event.getProofId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("Comprobante aprobado para factura " + event.getFacturaId());
        auditoriaRepository.save(auditoria);

        if (mailSender != null) {
            try {
                CustomerResponse cliente = customerClient.getClienteById(event.getClienteId());
                if (cliente != null && cliente.getEmailFactura() != null) {
                    SimpleMailMessage msg = new SimpleMailMessage();
                    msg.setTo(cliente.getEmailFactura());
                    msg.setSubject("Comprobante aprobado – Factura #" + event.getFacturaId());
                    msg.setText("Su comprobante de pago ha sido aprobado.");
                    mailSender.send(msg);
                }
            } catch (Exception e) {
                log.error("Error enviando correo de aprobación", e);
            }
        }
    }

    @Override
    @Transactional
    public void procesarComprobanteRechazado(PaymentProofRejectedEvent event) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion("COMPROBANTE_RECHAZADO");
        auditoria.setEntidad("PAYMENT_PROOF");
        auditoria.setEntidadId(event.getProofId());
        auditoria.setUsuario("SISTEMA");
        auditoria.setFecha(LocalDateTime.now());
        auditoria.setDetalles("Comprobante rechazado: " + event.getMotivo());
        auditoriaRepository.save(auditoria);

        if (mailSender != null) {
            try {
                CustomerResponse cliente = customerClient.getClienteById(event.getClienteId());
                if (cliente != null && cliente.getEmailFactura() != null) {
                    SimpleMailMessage msg = new SimpleMailMessage();
                    msg.setTo(cliente.getEmailFactura());
                    msg.setSubject("Comprobante rechazado – Factura #" + event.getFacturaId());
                    msg.setText("Su comprobante fue rechazado. Motivo: " + event.getMotivo());
                    mailSender.send(msg);
                }
            } catch (Exception e) {
                log.error("Error enviando correo de rechazo", e);
            }
        }
    }



}