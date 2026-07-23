'use strict';

function validateCheckRequest(req, res, next) {
  const { key, cost } = req.body || {};

  if (!key || typeof key !== 'string') {
    return res.status(400).json({ error: 'key (string) is required' });
  }
  if (cost !== undefined && (typeof cost !== 'number' || cost <= 0)) {
    return res.status(400).json({ error: 'cost must be a positive number' });
  }
  next();
}

module.exports = { validateCheckRequest };
