package com.contabilidad.customer.client;

import com.contabilidad.customer.dto.AuthRegisterRequest;
import com.contabilidad.customer.dto.AuthUserResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "auth-service", url = "http://localhost:8081")
public interface AuthClient {

    @PostMapping("/auth/register")
    ResponseEntity<AuthUserResponse> register(
            @RequestBody AuthRegisterRequest request,
            @RequestHeader("Authorization") String authorization);

    @GetMapping("/auth/users/lookup")
    ResponseEntity<AuthUserResponse> lookupByEmail(@RequestParam("email") String email);
}
