CREATE TABLE IF NOT EXISTS facturas (
                                        id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                        cliente_id BIGINT,
                                        deuda_id BIGINT,
                                        numero_factura VARCHAR(255),
    fecha_emision DATE,
    sub_total DOUBLE,
    igv DOUBLE,
    total DOUBLE,
    monto DOUBLE,
    estado VARCHAR(50),
    ruta_archivo VARCHAR(500)
    );