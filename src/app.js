const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const resumeRoutes = require("./routes/resumeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

/**
 * Rate Limiter
 */
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 5, // limit each IP to 5 requests per minute
  message: {
    success: false,
    message:
      "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

app.get("/", (req, res) => {
  res.send("Resume Parser API Running");
});

app.use("/api/resume", resumeRoutes);

module.exports = app;