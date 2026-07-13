const express = require("express");
const multer = require("multer");

const {
  parseResume,
  parseAndSaveResume,
  getResumeHistory,
  getResumeById,
  reparseResumeById,
} = require("../controllers/resumeController");
const authenticate = require("../middleware/auth.middleware");

const router = express.Router();

const upload = multer({
  dest: "src/uploads/",
});
const memoryUpload = multer({
  storage: multer.memoryStorage(),
});

router.post(
  "/parse",
  upload.single("resume"),
  parseResume
);
router.post(
  "/parse-save",
  memoryUpload.single("resume"),
  parseAndSaveResume
);
router.get("/history", authenticate, getResumeHistory);
router.get("/history/:id", authenticate, getResumeById);
router.post("/reparse/:id", reparseResumeById);

module.exports = router;