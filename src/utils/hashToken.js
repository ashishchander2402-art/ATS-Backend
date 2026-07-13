const crypto = require("crypto");

/**
 * Hash tokens (refresh / reset) with SHA-256 before storing in DB.
 */
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

module.exports = hashToken;
