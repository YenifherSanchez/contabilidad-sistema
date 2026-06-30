package com.contabilidad.paymentproof.service.impl;

import com.contabilidad.paymentproof.client.AccountingClient;
import com.contabilidad.paymentproof.config.RabbitMQConfig;
import com.contabilidad.paymentproof.dto.CobroRequest;
import com.contabilidad.paymentproof.dto.PaymentProofResponse;
import com.contabilidad.paymentproof.entity.PaymentProof;
import com.contabilidad.paymentproof.event.PaymentProofApprovedEvent;
import com.contabilidad.paymentproof.event.PaymentProofRejectedEvent;
import com.contabilidad.paymentproof.event.PaymentProofUploadedEvent;
import com.contabilidad.paymentproof.repository.PaymentProofRepository;
import com.contabilidad.paymentproof.service.PaymentProofService;
import io.minio.*;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentProofServiceImpl implements PaymentProofService {

    private final PaymentProofRepository repository;
    private final MinioClient minioClient;
    private final AccountingClient accountingClient;
    private final RabbitTemplate rabbitTemplate;
    private String bucket = "comprobantes";

    @Override
    @Transactional
    public PaymentProofResponse subirComprobante(MultipartFile archivo, Long facturaId, Long clienteId) throws Exception {
        String objectName = UUID.randomUUID() + "_" + archivo.getOriginalFilename();
        boolean found = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
        if (!found) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
        }
        minioClient.putObject(
                PutObjectArgs.builder()
                        .bucket(bucket)
                        .object(objectName)
                        .stream(archivo.getInputStream(), archivo.getSize(),
                                -1)
                        .contentType(archivo.getContentType())
                        .contentType("application/pdf")   // ← agregá esto

                        .build()
        );
        PaymentProof proof = new PaymentProof();
        proof.setClienteId(clienteId);
        proof.setFacturaId(facturaId);
        proof.setRutaArchivo(objectName);
        proof.setFechaSubida(LocalDateTime.now());
        proof.setEstado(PaymentProof.Estado.PENDIENTE);
        proof = repository.save(proof);

        // Publicar evento: comprobante subido
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.RK_UPLOADED,
                new PaymentProofUploadedEvent(proof.getId(), clienteId, facturaId, proof.getFechaSubida())
        );

        return mapToResponse(proof);
    }

    @Override
    public List<PaymentProofResponse> listarPendientes() {
        return repository.findByEstado(PaymentProof.Estado.PENDIENTE)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PaymentProofResponse aprobarComprobante(Long id) {
        PaymentProof proof = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));
        proof.setEstado(PaymentProof.Estado.APROBADO);
        proof = repository.save(proof);

        CobroRequest cobro = new CobroRequest();
        cobro.setFacturaId(proof.getFacturaId());
        cobro.setMonto(BigDecimal.ZERO);
        cobro.setMetodoPago("TRANSFERENCIA");
        try { accountingClient.registrarCobro(cobro); } catch (Exception e) {}

        // Publicar evento: comprobante aprobado
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.RK_APPROVED,
                new PaymentProofApprovedEvent(proof.getId(), proof.getFacturaId(), proof.getClienteId())
        );

        return mapToResponse(proof);
    }

    @Override
    @Transactional
    public PaymentProofResponse rechazarComprobante(Long id, String comentario) {
        PaymentProof proof = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));
        proof.setEstado(PaymentProof.Estado.RECHAZADO);
        proof.setComentario(comentario);
        proof = repository.save(proof);

        // Publicar evento: comprobante rechazado
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.RK_REJECTED,
                new PaymentProofRejectedEvent(proof.getId(), proof.getFacturaId(), proof.getClienteId(), comentario)
        );

        return mapToResponse(proof);
    }

    @Override
    public List<PaymentProofResponse> listarPorCliente(Long clienteId) {
        return repository.findByClienteId(clienteId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public byte[] descargarComprobante(Long id) throws Exception {
        PaymentProof proof = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comprobante no encontrado"));
        if (proof.getRutaArchivo() == null || proof.getRutaArchivo().isBlank()) {
            throw new RuntimeException("Archivo no disponible");
        }
        try (InputStream stream = minioClient.getObject(
                GetObjectArgs.builder().bucket(bucket).object(proof.getRutaArchivo()).build())) {
            return stream.readAllBytes();
        }
    }

    private PaymentProofResponse mapToResponse(PaymentProof p) {
        return new PaymentProofResponse(
                p.getId(), p.getClienteId(), p.getFacturaId(),
                p.getRutaArchivo(), p.getFechaSubida(),
                p.getEstado().name(), p.getComentario()
        );
    }
}