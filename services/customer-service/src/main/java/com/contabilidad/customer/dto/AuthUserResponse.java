package com.contabilidad.customer.dto;

import lombok.Data;

@Data
public class AuthUserResponse {
    private Long userId;
    private String email;
    private String rol;
}
