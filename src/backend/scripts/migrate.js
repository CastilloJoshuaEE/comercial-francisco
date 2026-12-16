// Ejecutor de migraciones evolutivas (convencion Flyway: V<n>__descripcion.sql)
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const dir = process.env.MIGRATIONS_DIR || path.resolve(__dirname, '../../../database/migrations');

async function main() {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY, nombre TEXT NOT NULL, aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now())`);

  const aplicadas = new Set((await db.query('SELECT version FROM schema_migrations')).rows.map((r) => r.version));
  const archivos = fs.readdirSync(dir)
    .map((f) => ({ f, m: /^V(\d+)__.+\.sql$/.exec(f) }))
    .filter((x) => x.m)
    .map((x) => ({ archivo: x.f, version: Number(x.m[1]) }))
    .sort((a, b) => a.version - b.version);

  for (const { archivo, version } of archivos) {
    if (aplicadas.has(version)) continue;
    const sql = fs.readFileSync(path.join(dir, archivo), 'utf8');
    await db.tx(async (c) => {
      await c.query(sql);
      await c.query('INSERT INTO schema_migrations (version, nombre) VALUES ($1, $2)', [version, archivo]);
    });
    console.log(`Migracion aplicada: ${archivo}`);
  }
  console.log('Base de datos actualizada.');
}

main()
  .then(() => db.pool.end())
  .catch((err) => { console.error(err); process.exit(1); });
