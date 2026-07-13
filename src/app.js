const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const resumeRoutes = require("./routes/resumeRoutes");
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/error.middleware");
const { generalLimiter } = require("./middleware/rateLimiter");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(generalLimiter);

app.get("/", (req, res) => {
  res.send("Resume Parser API Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
