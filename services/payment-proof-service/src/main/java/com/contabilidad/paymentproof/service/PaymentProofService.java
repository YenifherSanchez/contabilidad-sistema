package com.contabilidad.paymentproof.service;

import com.contabilidad.paymentproof.dto.PaymentProofResponse;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface PaymentProofService {
    PaymentProofResponse subirComprobante(MultipartFile archivo, Long facturaId, Long clienteId) throws Exception;
    List<PaymentProofResponse> listarPendientes();
    PaymentProofResponse aprobarComprobante(Long id);
    PaymentProofResponse rechazarComprobante(Long id, String comentario);
    List<PaymentProofResponse> listarPorCliente(Long clienteId);
    byte[] descargarComprobante(Long id) throws Exception;
}
