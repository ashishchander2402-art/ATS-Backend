const jwt = require("jsonwebtoken");
const hashToken = require("../utils/hashToken");
const generateAccessToken = require("../utils/generateAccessToken");
const generateRefreshToken = require("../utils/generateRefreshToken");
const {
  refreshTokenSecret,
  accessTokenExpire,
} = require("../config/jwt");

const REFRESH_COOKIE_NAME = "refreshToken";

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

const setRefreshTokenCookie = (res, refreshToken) => {
  res.cookie(
    REFRESH_COOKIE_NAME,
    refreshToken,
    getRefreshCookieOptions()
  );
};

const clearRefreshTokenCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions());
};

const createTokenPair = (userId, email) => {
  const accessToken = generateAccessToken(userId, email);
  const refreshToken = generateRefreshToken(userId, email);

  return { accessToken, refreshToken };
};

const verifyRefreshToken = (token) =>
  jwt.verify(token, refreshTokenSecret);

const hashRefreshToken = (refreshToken) =>
  hashToken(refreshToken);

module.exports = {
  REFRESH_COOKIE_NAME,
  accessTokenExpire,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
  createTokenPair,
  verifyRefreshToken,
  hashRefreshToken,
};
