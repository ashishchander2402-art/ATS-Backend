const authService = require("../services/auth.service");
const ApiResponse = require("../utils/ApiResponse");
const {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
  accessTokenExpire,
} = require("../services/token.service");

const signup = async (req, res, next) => {
  try {
    const user = await authService.signup(req.body);

    return ApiResponse.success(
      res,
      201,
      "Account created successfully",
      { user }
    );
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } =
      await authService.login(req.body);

    setRefreshTokenCookie(res, refreshToken);

    return ApiResponse.success(res, 200, "Login successful", {
      accessToken,
      expiresIn: accessTokenExpire,
      user,
    });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const incomingRefreshToken = req.cookies.refreshToken;

    const { accessToken } =
      await authService.refreshAccessToken(
        incomingRefreshToken
      );

    return ApiResponse.success(
      res,
      200,
      "Access token refreshed successfully",
      {
        accessToken,
        expiresIn: accessTokenExpire,
      }
    );
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user.userId);
    clearRefreshTokenCookie(res);

    return ApiResponse.success(
      res,
      200,
      "Logged out successfully"
    );
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.body.email);

    return ApiResponse.success(
      res,
      200,
      "If an account with that email exists, a password reset link has been sent"
    );
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.body);

    return ApiResponse.success(
      res,
      200,
      "Password reset successful"
    );
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(
      req.user.userId
    );

    return ApiResponse.success(
      res,
      200,
      "Profile fetched successfully",
      { user }
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  getProfile,
};
