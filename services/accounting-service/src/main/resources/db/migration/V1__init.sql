CREATE TABLE IF NOT EXISTS cuentas_contables (
                                                 codigo VARCHAR(10) PRIMARY KEY,
    nombre VARCHAR(255)
    );

CREATE TABLE IF NOT EXISTS asientos (
                                        id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                        fecha DATE,
                                        descripcion VARCHAR(500),
    tipo VARCHAR(50),
    referencia_id BIGINT
    );

CREATE TABLE IF NOT EXISTS asiento_detalle (
                                               id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                               asiento_id BIGINT,
                                               cuenta_codigo VARCHAR(10),
    debe DECIMAL(19,2),
    haber DECIMAL(19,2),
    descripcion VARCHAR(500),
    CONSTRAINT fk_asiento FOREIGN KEY (asiento_id) REFERENCES asientos(id),
    CONSTRAINT fk_cuenta FOREIGN KEY (cuenta_codigo) REFERENCES cuentas_contables(codigo)
    );