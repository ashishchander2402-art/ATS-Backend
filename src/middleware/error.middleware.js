const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || [];

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    message = "Email is already registered";
    errors = [];
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 422;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  return ApiResponse.error(res, statusCode, message, errors);
};

module.exports = errorHandler;
