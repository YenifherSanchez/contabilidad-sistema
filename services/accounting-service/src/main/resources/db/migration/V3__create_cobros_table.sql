CREATE TABLE IF NOT EXISTS cobros (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    factura_id BIGINT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    fecha_cobro DATE NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL,
    referencia VARCHAR(255),
    estado VARCHAR(20) DEFAULT 'COMPLETADO',
    created_at DATE DEFAULT(CURRENT_DATE)
);