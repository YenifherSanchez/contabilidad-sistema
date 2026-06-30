package com.contabilidad.billing.service.impl;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.contabilidad.billing.client.CustomerClient;
import com.contabilidad.billing.dto.CustomerResponse;
import com.contabilidad.billing.dto.FacturaRequest;
import com.contabilidad.billing.dto.FacturaResponse;
import com.contabilidad.billing.dto.GenerarFacturaRequest;
import com.contabilidad.billing.entity.Factura;
import com.contabilidad.billing.event.InvoiceCreatedEvent;
import com.contabilidad.billing.repository.FacturaRepository;
import com.contabilidad.billing.service.FacturaService;
import com.contabilidad.billing.service.MinioService;
import com.contabilidad.billing.service.PdfGeneratorService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class FacturaServiceImpl implements FacturaService {

    private final FacturaRepository facturaRepository;
    private final MinioService minioService;
    private final CustomerClient customerClient;
    private final PdfGeneratorService pdfGeneratorService;

    @Autowired(required = false)
    private RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.enabled:false}")
    private boolean rabbitmqEnabled;

    @Value("${minio.bucket}")
    private String bucket;

    // Método original de subir archivo manual (lo conservamos)
    @Override
    @Transactional
    public FacturaResponse guardarFactura(FacturaRequest request) throws Exception {
        MultipartFile archivo = request.getArchivo();
        String rutaArchivo = minioService.uploadFile(archivo);
        Factura factura = new Factura();
        factura.setDeudaId(request.getDeudaId());
        factura.setRutaArchivo(rutaArchivo);
        factura.setNumeroFactura(request.getNumeroFactura());
        factura.setFechaEmision(LocalDate.now());
        factura.setMonto(request.getMonto());
        factura.setSubTotal(request.getMonto()); // asumimos un único monto
        factura.setIgv(0.0);
        factura.setTotal(request.getMonto());
        factura.setEstado("PENDIENTE");
        factura = facturaRepository.save(factura);
        return mapToResponse(factura);
    }

    @Override
    public Resource descargarFactura(Long id) throws Exception {
        Factura factura = facturaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Factura no encontrada"));
        InputStream is = minioService.downloadFile(factura.getRutaArchivo());
        byte[] contenido = is.readAllBytes();
        return new ByteArrayResource(contenido);
    }

    @Override
    public List<FacturaResponse> listarFacturasPorCliente(Long clienteId) {
        return facturaRepository.findByClienteId(clienteId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<FacturaResponse> listarTodasFacturas() {
        return facturaRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    @CircuitBreaker(name = "customerService", fallbackMethod = "fallbackGenerarFactura")
    public FacturaResponse generarFacturaDesdeDatos(GenerarFacturaRequest request) throws Exception {
        // ✅ Obtener el token del contexto de seguridad
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String token = (String) authentication.getCredentials();

        // 1. Obtener datos del cliente (CON EL TOKEN)
        CustomerResponse customer = customerClient.getCustomerById(
                request.getClienteId(),
                "Bearer " + token);

        if (customer == null) {
            throw new RuntimeException("Cliente no encontrado");
        }

        // 2. Calcular montos
        double subtotal = request.getItems().stream()
                .mapToDouble(i -> i.getCantidad() * i.getPrecioUnitario())
                .sum();
        double igv = subtotal * 0.18;
        double total = subtotal + igv;

        // 3. Generar número de factura
        String numeroFactura = request.getNumeroFactura();
        if (numeroFactura == null || numeroFactura.isBlank()) {
            numeroFactura = "F001-" + System.currentTimeMillis();
        }

        // 4. Generar PDF
        byte[] pdfBytes = pdfGeneratorService.generateInvoicePdf(
                request.getItems(), customer, numeroFactura, subtotal, igv, total);

        // 5. Subir PDF a MinIO
        String rutaArchivo = minioService.uploadFileFromBytes(pdfBytes, numeroFactura + ".pdf");

        // 6. Guardar entidad
        Factura factura = new Factura();
        factura.setClienteId(request.getClienteId());
        factura.setDeudaId(null);
        factura.setRutaArchivo(rutaArchivo);
        factura.setNumeroFactura(numeroFactura);
        factura.setFechaEmision(LocalDate.now());
        factura.setSubTotal(subtotal);
        factura.setIgv(igv);
        factura.setTotal(total);
        factura.setMonto(total);
        factura.setEstado("PENDIENTE");
        factura = facturaRepository.save(factura);

        // 7. Publicar evento (opcional si RabbitMQ está disponible)
        if (rabbitmqEnabled && rabbitTemplate != null) {
            try {
                InvoiceCreatedEvent event = new InvoiceCreatedEvent(
                        factura.getId(), factura.getClienteId(), subtotal, igv, total,
                        factura.getFechaEmision(), numeroFactura);
                rabbitTemplate.convertAndSend("accounting.exchange", "invoice.created", event);
            } catch (Exception e) {
                log.warn("No se pudo publicar evento de factura creada: {}", e.getMessage());
            }
        }

        return mapToResponse(factura);
    }

    // Método de fallback para el circuit breaker
    public FacturaResponse fallbackGenerarFactura(GenerarFacturaRequest request, Throwable t) throws Exception {
        log.error("Circuit breaker activado para customerService al generar factura. Error: {}", t.getMessage());
        // Lanzamos una excepción controlada para que el controlador devuelva un mensaje
        // claro
        throw new RuntimeException("No se pueden obtener los datos del cliente en este momento. Factura no generada.");
    }

    @Override
    public FacturaResponse obtenerFactura(Long id) {
        Factura factura = facturaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Factura no encontrada"));
        return mapToResponse(factura);
    }

    @Override
    @Transactional
    public void actualizarEstadoFactura(Long id, String nuevoEstado) {
        Factura factura = facturaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Factura no encontrada"));
        factura.setEstado(nuevoEstado);
        facturaRepository.save(factura);
    }

    private FacturaResponse mapToResponse(Factura f) {
        FacturaResponse r = new FacturaResponse();
        r.setId(f.getId());
        r.setDeudaId(f.getDeudaId());
        r.setClienteId(f.getClienteId());
        r.setNumeroFactura(f.getNumeroFactura());
        r.setFechaEmision(f.getFechaEmision());
        r.setMonto(f.getMonto());
        r.setSubTotal(f.getSubTotal());
        r.setIgv(f.getIgv());
        r.setTotal(f.getTotal());
        r.setEstado(f.getEstado());
        r.setRutaArchivo(f.getRutaArchivo());
        return r;
    }
}