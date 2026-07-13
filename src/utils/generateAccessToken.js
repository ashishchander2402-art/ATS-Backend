const jwt = require("jsonwebtoken");
const {
  accessTokenSecret,
  accessTokenExpire,
} = require("../config/jwt");

const generateAccessToken = (userId, email) =>
  jwt.sign({ userId, email }, accessTokenSecret, {
    expiresIn: accessTokenExpire,
  });

module.exports = generateAccessToken;
