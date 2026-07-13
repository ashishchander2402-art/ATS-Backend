const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const hashToken = require("../utils/hashToken");
const generateRandomToken = require("../utils/generateRandomToken");
const {
  createTokenPair,
  hashRefreshToken,
  verifyRefreshToken,
} = require("./token.service");
const { sendPasswordResetEmail } = require("./email.service");

const sanitizeUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const signup = async ({ firstName, lastName, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
  });

  return sanitizeUser(user);
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select(
    "+password +refreshTokenHash"
  );

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { accessToken, refreshToken } = createTokenPair(
    user._id,
    user.email
  );

  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  };
};

const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token not found");
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded.userId).select(
    "+refreshTokenHash"
  );

  if (!user || !user.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const incomingHash = hashRefreshToken(incomingRefreshToken);

  if (incomingHash !== user.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const accessToken = createTokenPair(
    user._id,
    user.email
  ).accessToken;

  return { accessToken };
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    refreshTokenHash: null,
  });
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    return;
  }

  const resetToken = generateRandomToken();
  const hashedToken = hashToken(resetToken);

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  await sendPasswordResetEmail(user.email, resetToken);
};

const resetPassword = async ({ token, password }) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    throw new ApiError(400, "Invalid or expired reset token");
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined;

  await user.save();
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return sanitizeUser(user);
};

module.exports = {
  signup,
  login,
  refreshAccessToken,
  logout,
  forgotPassword,
  resetPassword,
  getProfile,
};
