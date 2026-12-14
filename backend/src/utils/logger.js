/**
 * Centralized Logger & Request Monitoring Middleware.
 */

function formatTimestamp() {
  return new Date().toISOString();
}

function info(scope, message, meta) {
  const suffix = meta ? ` ${JSON.stringify(meta)}` : '';
  console.log(`[${formatTimestamp()}] [INFO] [${scope}] ${message}${suffix}`);
}

function warn(scope, message, meta) {
  const suffix = meta ? ` ${JSON.stringify(meta)}` : '';
  console.warn(`[${formatTimestamp()}] [WARN] [${scope}] ${message}${suffix}`);
}

function error(scope, message, err) {
  const details = err instanceof Error ? err.message : (err ? JSON.stringify(err) : '');
  console.error(`[${formatTimestamp()}] [ERROR] [${scope}] ${message}${details ? ` :: ${details}` : ''}`);
}

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(
        `[${formatTimestamp()}] [HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`
      );
    }
  });
  next();
}

module.exports = {
  info,
  warn,
  error,
  requestLogger
};
