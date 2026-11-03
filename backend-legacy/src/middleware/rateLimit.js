const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

/**
 * Generate a safe rate-limit key.
 * Prefer authenticated user ID when requested,
 * otherwise fall back to the client's IP.
 */
const getKey = (req, useUser = false) => {
  if (useUser && req.user?.id) {
    return `user:${req.user.id}`;
  }

  if (req.ip) {
    return `ip:${ipKeyGenerator(req.ip)}`;
  }

  if (req.socket?.remoteAddress) {
    return `ip:${ipKeyGenerator(req.socket.remoteAddress)}`;
  }

  return "unknown";
};

/**
 * Factory for creating consistent rate limiters.
 */
const createLimiter = ({
  windowMs,
  limit,
  message,
  useUser = false,
  skipSuccessfulRequests = false,
}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,

    keyGenerator: (req) => getKey(req, useUser),

    skipSuccessfulRequests,

    message: {
      error: {
        message,
      },
    },
  });

/**
 * AI / LLM requests
 * 15 requests per minute per authenticated user.
 */
const aiLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 15,
  useUser: true,
  message: "Too many AI requests — please wait a minute and retry.",
});

/**
 * Login / authentication
 * 30 attempts every 15 minutes per IP.
 */
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many auth attempts — please wait and retry.",
});

/**
 * Account registration
 * 10 accounts / attempts per hour per IP.
 */
const signupLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: "Too many signup attempts — please try again later.",
});

/**
 * Password reset requests
 * Prevents reset-email spam.
 */
const passwordResetLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many password reset requests — please try again later.",
});

/**
 * Email verification resend
 */
const verificationLimiter = createLimiter({
  windowMs: 30 * 60 * 1000,
  limit: 5,
  useUser: true,
  message: "Too many verification requests — please try again later.",
});

/**
 * File uploads
 */
const uploadLimiter = createLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  useUser: true,
  message: "Too many uploads — please wait before uploading more files.",
});

/**
 * Expensive exports / report generation
 */
const exportLimiter = createLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  useUser: true,
  message: "Too many export requests — please try again later.",
});

/**
 * Search endpoints
 */
const searchLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  useUser: true,
  message: "Too many search requests — please slow down.",
});

/**
 * Normal authenticated API calls
 */
const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  useUser: true,
  message: "Too many API requests — please try again shortly.",
});

/**
 * Public / unauthenticated API
 */
const publicApiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: "Too many requests from this IP — please try again later.",
});

/**
 * Contact / feedback forms
 * Useful for preventing email spam.
 */
const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many messages submitted — please try again later.",
});

/**
 * Sensitive account changes:
 * - change password
 * - change email
 * - disable MFA
 * - delete account
 */
const sensitiveActionLimiter = createLimiter({
  windowMs: 30 * 60 * 1000,
  limit: 10,
  useUser: true,
  message: "Too many sensitive account operations — please try again later.",
});

/**
 * Admin operations
 */
const adminLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  useUser: true,
  message: "Too many admin requests — please slow down.",
});

/**
 * Very expensive AI operations
 * e.g. document analysis, image processing, long generations
 */
const expensiveAiLimiter = createLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  useUser: true,
  message:
    "Too many resource-intensive AI requests — please try again later.",
});

/**
 * Generic global protection.
 * Apply near the top of your middleware stack.
 */
const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  message: "Too many requests — please try again later.",
});

module.exports = {
  globalLimiter,

  // Auth
  authLimiter,
  signupLimiter,
  passwordResetLimiter,
  verificationLimiter,
  sensitiveActionLimiter,

  // AI
  aiLimiter,
  expensiveAiLimiter,

  // API
  apiLimiter,
  publicApiLimiter,
  searchLimiter,

  // Other
  uploadLimiter,
  exportLimiter,
  contactLimiter,
  adminLimiter,
};