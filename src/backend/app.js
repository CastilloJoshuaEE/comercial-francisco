const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const { autenticar } = require('./middlewares/auth');
const { noEncontrado, manejarErrores } = require('./middlewares/error');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', version: '1.0.1' }));

app.use('/api/auth', require('./modules/auth/auth.routes'));

// Todo lo siguiente exige sesion valida
app.use('/api', autenticar);
app.use('/api/dashboard', require('./modules/dashboard/dashboard.routes'));
app.use('/api/clientes', require('./modules/clientes/clientes.routes'));
app.use('/api/creditos', require('./modules/creditos/creditos.routes'));
app.use('/api/abonos', require('./modules/abonos/abonos.routes'));
app.use('/api/cortes', require('./modules/cortes/cortes.routes'));
app.use('/api/notificaciones', require('./modules/notificaciones/notificaciones.routes'));
app.use('/api/auditoria', require('./modules/auditoria/auditoria.routes'));
app.use('/api/usuarios', require('./modules/usuarios/usuarios.routes'));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
