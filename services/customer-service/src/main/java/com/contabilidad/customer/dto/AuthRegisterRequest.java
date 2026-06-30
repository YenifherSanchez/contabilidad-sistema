package com.contabilidad.customer.dto;

import lombok.Data;

@Data
public class AuthRegisterRequest {
    private String email;
    private String password;
    private String rol;
}
