# Comercial Francisco - Control de Créditos y Abonos

Sistema web para administrar clientes, créditos, abonos, fechas de corte y alertas de vencimiento, con bitácora de auditoría inmutable y control de acceso por rol (administrador y cajero).

## Arquitectura

| Capa | Tecnología | Ruta |
|---|---|---|
| Frontend (SPA) | React 18, React Router, Axios, Tailwind CSS, Vite | `src/frontend/` |
| Backend (API REST) | Node.js, Express, JWT, bcrypt | `src/backend/` |
| Base de datos | PostgreSQL 16 | `database/` |
| Pruebas | Jest, colección Postman | `qa/automated-tests/` |
| Integración continua | Jenkins (ESLint, Jest, build, SHA-256) | `ci/Jenkinsfile` |
| Configuración | `.env`, plantilla YAML, Docker Compose | `deploy/config/`, `docker-compose.yml` |

Estructura del backend:

```
src/backend/
  config/         variables de entorno y conexión a PostgreSQL
  middlewares/    autenticación JWT, roles, manejo de errores
  modules/        auth, clientes, creditos, abonos, cortes, notificaciones,
                  dashboard, usuarios, auditoria  (routes + service por módulo)
  services/saldos cálculo reutilizable de saldos, estados y línea de tiempo
  utils/          validadores, fechas, constantes
  scripts/        migrate.js (migraciones) y seed.js (datos de demostración)
```

## Requisitos

- Node.js 20 o superior y npm
- PostgreSQL 14 o superior (o Docker)

## Ejecución local

1. Instalar dependencias (genera también `package-lock.json`):
   ```
   npm install
   ```
2. Crear la base de datos vacía:
   ```
   createdb -U postgres comercial_francisco
   ```
3. Revisar `.env` en la raíz (ya incluido a partir de `deploy/config/.env.example`) y ajustar usuario y clave de PostgreSQL.
4. Aplicar migraciones y cargar datos de demostración:
   ```
   npm run migrate
   npm run seed
   ```
5. Iniciar API y frontend en dos terminales:
   ```
   npm run dev:api     # http://localhost:4000
   npm run dev:ui      # http://localhost:5173
   ```

Usuarios de demostración (cámbielos antes de usar en producción):

| Usuario | Contraseña | Rol |
|---|---|---|
| fmoreno | Admin2026! | Administrador |
| mgomez | Caja2026! | Cajero |

## Ejecución con Docker

```
docker compose up --build
```

Interfaz en http://localhost:8080 y API en http://localhost:4000. Las migraciones se aplican al iniciar la API. Para cargar los datos de demostración:

```
docker compose exec api node scripts/seed.js
```

## Pruebas y calidad

```
npm test        # Jest: saldos, validadores, fechas y control de roles
npm run lint    # ESLint en backend y frontend
```

La colección Postman está en `qa/automated-tests/postman/` y puede ejecutarse con Newman contra una API en marcha:
`npx newman run qa/automated-tests/postman/comercial_francisco.postman_collection.json`

## Reglas de negocio implementadas

- Cédula de 10 dígitos numéricos, sin duplicados; teléfono y nombre obligatorios.
- Saldo = suma de créditos menos abonos vigentes, calculado en el servidor; un abono no puede superar el saldo.
- Estado de cartera: vencido (corte pasado con saldo), por vencer (corte en 0 a 7 días) y al día.
- Solo el administrador otorga créditos, anula abonos, edita o desactiva clientes, define cortes, configura notificaciones y gestiona usuarios.
- Un cliente con deuda activa solo se desactiva con autorización explícita.
- Alertas según la anticipación configurada (entero mayor a cero) y el destino elegido.
- Toda operación relevante se registra en `auditoria`; un trigger de PostgreSQL impide modificar o borrar esos registros.
- La sesión expira por inactividad a los 5 minutos y el token JWT caduca según `JWT_EXPIRES_IN`.

## Migraciones

Los scripts siguen la convención `V<n>__descripcion.sql` en `database/migrations/` y se aplican con `npm run migrate` (se registran en la tabla `schema_migrations`). El archivo `database/ddl/comercial_francisco_schema_v1.0.1.sql` contiene el esquema completo consolidado.

## Versionado

Versionado semántico (MAJOR.MINOR.PATCH). Etiquete cada versión en Git (`git tag v1.0.1`) y registre la RFC y las notas de versión correspondientes.
