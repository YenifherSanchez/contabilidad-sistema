package com.contabilidad.notification.service;

import com.contabilidad.notification.dto.*;

public interface NotificationAuditService {
    void procesarDeudaCreada(DebtCreatedEventDTO event);
    void procesarPagoRegistrado(PaymentRegisteredEventDTO event);
    void procesarPagoRecibido(PaymentReceivedEventDTO event);   // <-- nuevo
    void procesarComprobanteSubido(PaymentProofUploadedEvent event);
    void procesarComprobanteAprobado(PaymentProofApprovedEvent event);
    void procesarComprobanteRechazado(PaymentProofRejectedEvent event);

}