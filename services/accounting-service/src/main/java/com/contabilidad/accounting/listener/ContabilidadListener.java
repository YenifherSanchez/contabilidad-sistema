package com.contabilidad.accounting.listener;

import com.contabilidad.accounting.entity.*;
import com.contabilidad.accounting.event.InvoiceCreatedEvent;
import com.contabilidad.accounting.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class ContabilidadListener {

    private final AsientoCabeceraRepository asientoCabeceraRepository;
    private final AsientoDetalleRepository asientoDetalleRepository;

    @RabbitListener(queues = "invoice.created.queue")
    @Transactional
    public void onInvoiceCreated(InvoiceCreatedEvent event) {
        // Crear asiento de venta
        AsientoCabecera asiento = new AsientoCabecera();
        asiento.setFecha(event.getFechaEmision());
        asiento.setDescripcion("Venta factura " + event.getNumeroFactura());
        asiento.setTipo("VENTA");
        asiento.setReferenciaId(event.getFacturaId());
        asiento = asientoCabeceraRepository.save(asiento);

        // Detalle 1: Debe a 121 Cuentas por Cobrar
        AsientoDetalle det1 = new AsientoDetalle();
        det1.setAsientoId(asiento.getId());
        det1.setCuentaCodigo("121");
        det1.setDebe(event.getTotal());
        det1.setHaber(BigDecimal.ZERO);
        det1.setDescripcion("Por venta factura " + event.getNumeroFactura());
        asientoDetalleRepository.save(det1);

        // Detalle 2: Haber a 701 Ventas
        AsientoDetalle det2 = new AsientoDetalle();
        det2.setAsientoId(asiento.getId());
        det2.setCuentaCodigo("701");
        det2.setDebe(BigDecimal.ZERO);
        det2.setHaber(event.getSubTotal());
        det2.setDescripcion("Venta mercaderías");
        asientoDetalleRepository.save(det2);

        // Detalle 3: Haber a 401 IGV
        AsientoDetalle det3 = new AsientoDetalle();
        det3.setAsientoId(asiento.getId());
        det3.setCuentaCodigo("401");
        det3.setDebe(BigDecimal.ZERO);
        det3.setHaber(event.getIgv());
        det3.setDescripcion("IGV débito fiscal");
        asientoDetalleRepository.save(det3);
    }
}