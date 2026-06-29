CREATE TABLE IF NOT EXISTS payment_proofs (
                                              id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                              cliente_id BIGINT,
                                              factura_id BIGINT,
                                              ruta_archivo VARCHAR(500),
    fecha_subida DATETIME,
    estado VARCHAR(50),
    comentario VARCHAR(500)
    );