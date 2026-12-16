-- V3: parametros de notificaciones de vencimiento (fila unica)
CREATE TABLE config_notificaciones (
    id      INTEGER PRIMARY KEY CHECK (id = 1),
    dias    INTEGER NOT NULL CHECK (dias >= 1),
    auto    BOOLEAN NOT NULL DEFAULT TRUE,
    destino VARCHAR(10) NOT NULL DEFAULT 'todos' CHECK (destino IN ('todos', 'admin'))
);
INSERT INTO config_notificaciones (id, dias, auto, destino) VALUES (1, 3, TRUE, 'todos');
