package com.contabilidad.accounting.service;

import com.contabilidad.accounting.dto.CobroRequest;
import com.contabilidad.accounting.dto.CobroResponse;
import java.util.List;

public interface CobroService {
    void registrarCobro(CobroRequest request);
    List<CobroResponse> listarCobros();
}