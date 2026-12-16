const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: [path.resolve(__dirname, '../../../.env'), path.resolve(__dirname, '../.env')] });

const env = process.env.NODE_ENV || 'development';
if (env === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET es obligatorio en produccion');
}

module.exports = {
  env,
  port: parseInt(process.env.PORT || '4000', 10),
  tz: process.env.APP_TZ || 'America/Guayaquil',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  jwt: {
    secret: process.env.JWT_SECRET || 'solo-desarrollo-cambiar-en-produccion',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  db: process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        database: process.env.DB_NAME || 'comercial_francisco',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
      },
};
