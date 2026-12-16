-- V1: usuarios, clientes, creditos y abonos
CREATE TABLE usuarios (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    nombre        VARCHAR(80)  NOT NULL,
    rol           VARCHAR(10)  NOT NULL CHECK (rol IN ('admin', 'cajero')),
    activo        BOOLEAN      NOT NULL DEFAULT TRUE,
    creado_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE clientes (
    id         SERIAL PRIMARY KEY,
    cedula     VARCHAR(10)  NOT NULL UNIQUE CHECK (cedula ~ '^[0-9]{10}$'),
    nombre     VARCHAR(120) NOT NULL,
    telefono   VARCHAR(20)  NOT NULL,
    direccion  VARCHAR(200),
    correo     VARCHAR(120),
    activo     BOOLEAN      NOT NULL DEFAULT TRUE,
    creado_en  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE creditos (
    id                 SERIAL PRIMARY KEY,
    cliente_id         INTEGER       NOT NULL REFERENCES clientes(id),
    monto              NUMERIC(12,2) NOT NULL CHECK (monto > 0),
    fecha_otorgamiento DATE          NOT NULL,
    fecha_corte        DATE          NOT NULL,
    detalle            VARCHAR(300),
    usuario_id         INTEGER       REFERENCES usuarios(id),
    created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CONSTRAINT ck_corte_posterior CHECK (fecha_corte >= fecha_otorgamiento)
);
CREATE INDEX ix_creditos_cliente ON creditos (cliente_id);

CREATE SEQUENCE abonos_numero_seq START 1001;

CREATE TABLE abonos (
    id               SERIAL PRIMARY KEY,
    numero           BIGINT        NOT NULL UNIQUE DEFAULT nextval('abonos_numero_seq'),
    cliente_id       INTEGER       NOT NULL REFERENCES clientes(id),
    monto            NUMERIC(12,2) NOT NULL CHECK (monto > 0),
    metodo           VARCHAR(60)   NOT NULL,
    nota             VARCHAR(200),
    saldo_resultante NUMERIC(12,2) NOT NULL CHECK (saldo_resultante >= 0),
    usuario_id       INTEGER       REFERENCES usuarios(id),
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    anulado          BOOLEAN       NOT NULL DEFAULT FALSE,
    anulado_en       TIMESTAMPTZ,
    anulado_por      INTEGER       REFERENCES usuarios(id)
);
CREATE INDEX ix_abonos_cliente ON abonos (cliente_id);
CREATE INDEX ix_abonos_fecha ON abonos (created_at);
