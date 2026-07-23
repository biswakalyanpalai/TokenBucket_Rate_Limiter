'use strict';

const express = require('express');
const config = require('./config');
const rateLimiterRoutes = require('./routes/rateLimiter.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use('/', rateLimiterRoutes);
app.use(errorHandler); // must be registered last

app.listen(config.port, () => {
  console.log(
    `rate-limiter-service listening on :${config.port} ` +
    `(capacity=${config.bucket.capacity}, refillRate=${config.bucket.refillRate}/s)`
  );
});

module.exports = app;
