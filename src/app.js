const express = require('express');
const path = require('path');
const config = require('./config/env');
const apiRoutes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve processed uploads statically (handy for verifying results).
app.use('/uploads', express.static(path.resolve(process.cwd(), config.upload.dir)));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
