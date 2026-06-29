CREATE TABLE IF NOT EXISTS auditoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    accion VARCHAR(255),
    entidad VARCHAR(255),
    entidad_id BIGINT,
    usuario VARCHAR(255),
    fecha DATETIME,
    detalles VARCHAR(500)
    );