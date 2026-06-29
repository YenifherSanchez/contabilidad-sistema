CREATE TABLE IF NOT EXISTS contadores (
                                          id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                          nombre VARCHAR(255),
    email VARCHAR(255),
    telefono VARCHAR(50),
    user_id BIGINT
    );

CREATE TABLE IF NOT EXISTS clientes (
                                        id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                        nombre VARCHAR(255),
    email VARCHAR(255),
    telefono VARCHAR(50),
    direccion VARCHAR(255),
    user_id BIGINT,
    contador_id BIGINT,
    ruc VARCHAR(20) UNIQUE,
    razon_social VARCHAR(255),
    direccion_fiscal VARCHAR(255),
    email_factura VARCHAR(255),
    CONSTRAINT fk_contador FOREIGN KEY (contador_id) REFERENCES contadores(id)
    );