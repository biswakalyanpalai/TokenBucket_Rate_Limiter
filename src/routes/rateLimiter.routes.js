'use strict';

const { Router } = require('express');
const { checkBucket, getStats } = require('../services/tokenBucket.service');
const { validateCheckRequest } = require('../middleware/validateCheckRequest');

const router = Router();

// Called by the API Gateway for every incoming client request.
router.post('/check', validateCheckRequest, async (req, res, next) => {
  try {
    const { key, cost = 1 } = req.body;
    const result = await checkBucket(key, cost);
    res.json(result);
  } catch (err) {
    next(err); // handled by middleware/errorHandler.js
  }
});

// Scraped by the Monitoring service.
router.get('/metrics', (req, res) => {
  res.json({ service: 'rate-limiter-service', ...getStats() });
});

router.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = router;
