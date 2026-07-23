'use strict';

// Last middleware in the chain. Anything thrown or passed to next(err)
// upstream lands here instead of crashing the process or leaking stack
// traces to the client.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[error]', err.message);

  // Redis unreachable: tell the caller explicitly so they can decide to
  // fail open (let the request through) or fail closed at the gateway.
  if (err.message?.includes('redis') || err.code === 'ECONNREFUSED') {
    return res.status(503).json({ error: 'rate limiter temporarily unavailable' });
  }

  res.status(500).json({ error: 'internal error' });
}

module.exports = { errorHandler };
