package com.contabilidad.customer.config;

import com.contabilidad.customer.client.AuthClient;
import com.contabilidad.customer.dto.AuthUserResponse;
import com.contabilidad.customer.entity.Cliente;
import com.contabilidad.customer.entity.Contador;
import com.contabilidad.customer.repository.ClienteRepository;
import com.contabilidad.customer.repository.ContadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CustomerDataLoader implements CommandLineRunner {

    private final ContadorRepository contadorRepository;
    private final ClienteRepository clienteRepository;
    private final AuthClient authClient;

    @Override
    public void run(String... args) {
        seedContador();
        seedDemoCliente();
    }

    private void seedContador() {
        if (contadorRepository.findByEmail("contador@empresa.com").isPresent()) {
            return;
        }
        Long userId = lookupUserId("contador@empresa.com");
        if (userId == null) {
            System.out.println("⚠️ No se encontró usuario contador@empresa.com en auth-service");
            return;
        }
        Contador contador = new Contador();
        contador.setNombre("Contador Principal");
        contador.setEmail("contador@empresa.com");
        contador.setTelefono("999888777");
        contador.setUserId(userId);
        contadorRepository.save(contador);
        System.out.println("✅ Contador de prueba creado (contador@empresa.com)");
    }

    private void seedDemoCliente() {
        if (clienteRepository.findByEmail("user@empresa.com").isPresent()) {
            return;
        }
        Long userId = lookupUserId("user@empresa.com");
        if (userId == null) {
            System.out.println("⚠️ No se encontró usuario user@empresa.com en auth-service");
            return;
        }
        Cliente cliente = new Cliente();
        cliente.setRuc("20123456789");
        cliente.setRazonSocial("Cliente Demo SAC");
        cliente.setEmail("user@empresa.com");
        cliente.setTelefono("987654321");
        cliente.setDireccion("Av. Principal 123");
        cliente.setUserId(userId);
        cliente.setActivo(true);
        clienteRepository.save(cliente);
        System.out.println("✅ Cliente de prueba creado (user@empresa.com)");
    }

    private Long lookupUserId(String email) {
        try {
            ResponseEntity<AuthUserResponse> response = authClient.lookupByEmail(email);
            if (response.getBody() != null) {
                return response.getBody().getUserId();
            }
        } catch (Exception e) {
            System.out.println("⚠️ No se pudo consultar auth-service: " + e.getMessage());
        }
        return null;
    }
}
