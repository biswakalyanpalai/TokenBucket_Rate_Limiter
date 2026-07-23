# Token Bucket Rate Limiter

## Setup (Windows 11)

1. **Start Redis** (via Docker Desktop):
   ```powershell
   docker run -d -p 6379:6379 --name ratelimiter redis:alpine
   docker exec -it ratelimiter redis-cli ping   # should print PONG
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Run the service:**
   ```powershell
   node src\app.js
   ```
   You should see:
   ```
   rate-limiter-service listening on :4001 (capacity=5, refillRate=1/s)
   ```
   Leave this terminal running — open a **new** terminal for the next step.

4. **Test it** (in a second terminal):
   ```powershell
   curl.exe -X POST http://localhost:4001/check -H "Content-Type: application/json" -d '{\"key\":\"user-1\"}'
   curl.exe http://localhost:4001/metrics
   curl.exe http://localhost:4001/health
   ```

## Config (optional, via environment variables)

```powershell
$env:RATE_LIMIT_CAPACITY=100
$env:RATE_LIMIT_REFILL_RATE=10
node src\app.js
```

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `4001` | HTTP port |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis connection string |
| `RATE_LIMIT_CAPACITY` | `5` | max burst size (tokens) |
| `RATE_LIMIT_REFILL_RATE` | `1` | tokens added per second |
| `RATE_LIMIT_TTL_SECONDS` | `3600` | idle bucket expiry in Redis |

## File structure

```
src/
├── app.js                          entry point — wires everything together
├── config/index.js                 all settings in one place
├── redis/client.js                 Redis connection + atomic token bucket script
├── services/tokenBucket.service.js business logic (no HTTP concerns)
├── middleware/validateCheckRequest.js  request validation
├── middleware/errorHandler.js      centralized error handling
└── routes/rateLimiter.routes.js    HTTP endpoints (/check, /metrics, /health)
```
