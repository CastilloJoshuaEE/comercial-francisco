const app = require('./app');
const config = require('./config/env');

app.listen(config.port, () => {
  console.log(`API Comercial Francisco escuchando en el puerto ${config.port} (${config.env})`);
});
