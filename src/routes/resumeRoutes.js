const express = require("express");
const multer = require("multer");

const {
  parseResume,
  parseAndSaveResume,
  getResumeHistory,
  getAllParsedResumes,
  getResumeById,
  reparseResumeById,
} = require("../controllers/resumeController");
const {
  optionalAuthenticate,
} = require("../middleware/auth.middleware");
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
  optionalAuthenticate,
  memoryUpload.single("resume"),
  parseAndSaveResume
);
router.get("/history", authenticate, getResumeHistory);
router.get(
  "/view-all-resume-parsed-data",
  getAllParsedResumes
);
router.get("/history/:id", authenticate, getResumeById);
router.post("/reparse/:id", reparseResumeById);

module.exports = router;