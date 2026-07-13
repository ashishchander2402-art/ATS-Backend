const crypto = require("crypto");

/**
 * Generate a cryptographically secure random token.
 */
const generateRandomToken = () =>
  crypto.randomBytes(32).toString("hex");

module.exports = generateRandomToken;
