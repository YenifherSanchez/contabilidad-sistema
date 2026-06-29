package com.contabilidad.notification.listener;

import com.contabilidad.notification.dto.PaymentReceivedEventDTO;
import com.contabilidad.notification.service.NotificationAuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentReceivedListener {

    private final NotificationAuditService service;

    @RabbitListener(queues = "payment.received.queue")
    public void onPaymentReceived(PaymentReceivedEventDTO event) {
        log.info("Evento payment.received: facturaId={}, monto={}, metodo={}",
                event.getFacturaId(), event.getMonto(), event.getMetodoPago());
        service.procesarPagoRecibido(event);
    }
}