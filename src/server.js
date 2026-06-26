const app = require('./app');
const config = require('./config/env');
const { sequelize } = require('./models');

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established');

    // Sync models -> creates tables if they don't exist.
    await sequelize.sync({ alter: config.nodeEnv === 'development' });
    console.log('Models synchronized');

    app.listen(config.port, () => {
      console.log(`Server listening on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
