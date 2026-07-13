const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validation.middleware");
const authenticate = require("../middleware/auth.middleware");
const { authLimiter } = require("../middleware/rateLimiter");
const authController = require("../controllers/auth.controller");

const router = express.Router();

const passwordRules = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters")
  .matches(/[a-z]/)
  .withMessage("Password must contain at least one lowercase letter")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter")
  .matches(/[0-9]/)
  .withMessage("Password must contain at least one number")
  .matches(/[^A-Za-z0-9]/)
  .withMessage("Password must contain at least one special character");

router.post(
  "/signup",
  authLimiter,
  [
    body("firstName")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("First name cannot be empty"),
    body("lastName")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Last name cannot be empty"),
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail(),
    passwordRules,
  ],
  validate,
  authController.signup
);

router.post(
  "/login",
  authLimiter,
  [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail(),
    body("password")
      .notEmpty()
      .withMessage("Password is required"),
  ],
  validate,
  authController.login
);

router.post(
  "/refresh-token",
  authLimiter,
  authController.refreshToken
);

router.post(
  "/logout",
  authenticate,
  authController.logout
);

router.post(
  "/forgot-password",
  authLimiter,
  [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail(),
  ],
  validate,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  authLimiter,
  [
    body("token")
      .notEmpty()
      .withMessage("Reset token is required"),
    passwordRules,
  ],
  validate,
  authController.resetPassword
);

router.get(
  "/profile",
  authenticate,
  authController.getProfile
);

module.exports = router;
