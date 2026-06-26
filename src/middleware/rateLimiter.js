const redis = require('../config/redis');
const config = require('../config/env');

/**
 * Redis-backed, per-user rate limiter.
 *
 * Uses a fixed-window counter keyed by the authenticated user's ID
 * (extracted from the JWT by the `authenticate` middleware).
 * Must run AFTER `authenticate`.
 *
 * @param {object} [opts]
 * @param {number} [opts.max]            Max requests allowed per window.
 * @param {number} [opts.windowSeconds]  Window length in seconds.
 * @param {string} [opts.bucket]         Namespace so different endpoints keep
 *                                       independent per-user counters.
 */
function rateLimiter(opts = {}) {
  const max = opts.max || config.rateLimit.max;
  const windowSeconds = opts.windowSeconds || config.rateLimit.windowSeconds;
  const bucket = opts.bucket || 'global';

  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Authentication required for rate limiting' });
    }

    const key = `ratelimit:${bucket}:user:${req.user.id}`;

    try {
      // INCR returns the new value; on the first hit we set the TTL.
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, windowSeconds);
      }

      const ttl = await redis.ttl(key);
      const remaining = Math.max(max - current, 0);

      res.set('X-RateLimit-Limit', String(max));
      res.set('X-RateLimit-Remaining', String(remaining));
      res.set('X-RateLimit-Reset', String(ttl));

      if (current > max) {
        res.set('Retry-After', String(ttl));
        return res.status(429).json({
          message: `Rate limit exceeded. Try again in ${ttl} seconds.`,
        });
      }

      return next();
    } catch (err) {
      // Fail open if Redis is unavailable so the API stays usable.
      console.error('Rate limiter error:', err.message);
      return next();
    }
  };
}

module.exports = rateLimiter;
