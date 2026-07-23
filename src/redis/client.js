'use strict';

const Redis = require('ioredis');
const config = require('../config');

// Atomic: refill + check + decrement run as one indivisible operation in
// Redis, so concurrent requests across many app instances can't race.
const TOKEN_BUCKET_LUA = `
local key         = KEYS[1]
local capacity     = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now         = tonumber(ARGV[3])
local cost        = tonumber(ARGV[4])
local ttl_seconds = tonumber(ARGV[5])

local data = redis.call('HMGET', key, 'tokens', 'last_refill')
local tokens = tonumber(data[1])
local last_refill = tonumber(data[2])

if tokens == nil then
  tokens = capacity
  last_refill = now
end

local elapsed = math.max(0, now - last_refill)
tokens = math.min(capacity, tokens + elapsed * refill_rate)

local allowed = 0
if tokens >= cost then
  tokens = tokens - cost
  allowed = 1
end

redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)
redis.call('EXPIRE', key, ttl_seconds)

return { allowed, tostring(tokens) }
`;

const client = new Redis(config.redisUrl);

client.defineCommand('tokenBucket', { numberOfKeys: 1, lua: TOKEN_BUCKET_LUA });

client.on('error', (err) => {
  console.error('[redis] connection error:', err.message);
});

module.exports = client;
