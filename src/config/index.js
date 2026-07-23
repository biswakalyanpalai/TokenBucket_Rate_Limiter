'use strict';

module.exports = {
  port: Number(process.env.PORT || 4001),
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  bucket: {
    capacity: Number(process.env.RATE_LIMIT_CAPACITY || 5),
    refillRate: Number(process.env.RATE_LIMIT_REFILL_RATE || 1), // tokens/sec
    ttlSeconds: Number(process.env.RATE_LIMIT_TTL_SECONDS || 3600), // idle bucket expiry
  },
};
