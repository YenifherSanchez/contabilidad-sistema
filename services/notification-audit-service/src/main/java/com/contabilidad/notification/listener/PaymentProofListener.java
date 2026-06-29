package com.contabilidad.notification.listener;

import com.contabilidad.notification.dto.PaymentProofUploadedEvent;
import com.contabilidad.notification.dto.PaymentProofApprovedEvent;
import com.contabilidad.notification.dto.PaymentProofRejectedEvent;
import com.contabilidad.notification.service.NotificationAuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentProofListener {

    private final NotificationAuditService service;

    @RabbitListener(queues = "payment.proof.uploaded.queue")
    public void onUploaded(PaymentProofUploadedEvent event) {
        log.info("Evento payment.proof.uploaded: {}", event);
        service.procesarComprobanteSubido(event);
    }

    @RabbitListener(queues = "payment.proof.approved.queue")
    public void onApproved(PaymentProofApprovedEvent event) {
        log.info("Evento payment.proof.approved: {}", event);
        service.procesarComprobanteAprobado(event);
    }

    @RabbitListener(queues = "payment.proof.rejected.queue")
    public void onRejected(PaymentProofRejectedEvent event) {
        log.info("Evento payment.proof.rejected: {}", event);
        service.procesarComprobanteRechazado(event);
    }
}