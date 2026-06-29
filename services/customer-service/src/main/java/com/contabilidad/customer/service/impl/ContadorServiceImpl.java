package com.contabilidad.customer.service.impl;

import com.contabilidad.customer.entity.Contador;
import com.contabilidad.customer.repository.ContadorRepository;
import com.contabilidad.customer.service.ContadorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ContadorServiceImpl implements ContadorService {
    @Autowired
    private ContadorRepository contadorRepository;
    @Override
    public Contador createContador(Contador contador) {
        return contadorRepository.save(contador);
    }
    @Override
    public List<Contador> getAllContadores() {
        return contadorRepository.findAll();
    }
    @Override
    public Optional<Contador> getContadorById(Long id) {
        return contadorRepository.findById(id);
    }
}