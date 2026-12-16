-- V2: bitacora de auditoria inmutable (solo insercion)
CREATE TABLE auditoria (
    id         BIGSERIAL PRIMARY KEY,
    fecha      TIMESTAMPTZ NOT NULL DEFAULT now(),
    usuario_id INTEGER REFERENCES usuarios(id),
    usuario    VARCHAR(80)  NOT NULL,
    rol        VARCHAR(20)  NOT NULL,
    accion     VARCHAR(40)  NOT NULL,
    detalle    VARCHAR(400) NOT NULL,
    ip         VARCHAR(60),
    estado     VARCHAR(20)  NOT NULL DEFAULT 'Verificado'
);
CREATE INDEX ix_auditoria_fecha ON auditoria (fecha DESC);

CREATE OR REPLACE FUNCTION auditoria_inmutable() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'La bitacora de auditoria no admite modificaciones ni eliminaciones';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auditoria_inmutable
    BEFORE UPDATE OR DELETE ON auditoria
    FOR EACH ROW EXECUTE FUNCTION auditoria_inmutable();
