const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const resumeRoutes = require("./routes/resumeRoutes");
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/error.middleware");
const { generalLimiter } = require("./middleware/rateLimiter");

const app = express();

// Allow all origins (*). Using origin: true because browsers block
// Access-Control-Allow-Origin: * when credentials (cookies) are enabled.
const corsOptions = {
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(helmet());
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(generalLimiter);

app.get("/", (req, res) => {
  res.send("Resume Parser API Running");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
