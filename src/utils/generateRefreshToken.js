const jwt = require("jsonwebtoken");
const {
  refreshTokenSecret,
  refreshTokenExpire,
} = require("../config/jwt");

const generateRefreshToken = (userId, email) =>
  jwt.sign({ userId, email }, refreshTokenSecret, {
    expiresIn: refreshTokenExpire,
  });

module.exports = generateRefreshToken;
