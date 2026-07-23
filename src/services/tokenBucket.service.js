'use strict';

const redis = require('../redis/client');
const config = require('../config');

// In-memory counters for the /metrics endpoint. Fine for a single instance;
// swap for prom-client if this service is horizontally scaled and you need
// aggregate counts across instances.
const stats = { allowed: 0, blocked: 0 };

async function checkBucket(key, cost = 1) {
  const { capacity, refillRate, ttlSeconds } = config.bucket;
  const now = Date.now() / 1000; // seconds, fractional
  const bucketKey = `ratelimit:{${key}}`; // {} hash-tag, safe for Redis Cluster

  const [allowed, remaining] = await redis.tokenBucket(
    bucketKey, capacity, refillRate, now, cost, ttlSeconds
  );

  if (allowed === 1) stats.allowed++;
  else stats.blocked++;

  return { allowed: allowed === 1, remaining: parseFloat(remaining) };
}

function getStats() {
  return { capacity: config.bucket.capacity, refillRate: config.bucket.refillRate, ...stats };
}

module.exports = { checkBucket, getStats };
