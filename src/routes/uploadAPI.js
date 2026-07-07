import express from "express";

import upload from "../middleware/upload.js";

import Resume from "../models/Resume.js";

const router = express.Router();

router.post(
  "/upload-resume",

  upload.single("resume"),

  async (req, res) => {
    try {
      // Cloudinary file URL
      const fileUrl = req.file.path;

      // Extract resume text here
      const extractedText = "Resume extracted text";

      // Send to Gemini AI
      const aiResponse = {
        skills: ["React", "MongoDB"],
        experience: "3 years",
      };

      // Save in MongoDB
      const savedResume = await Resume.create({
        resume_file: {
          url: fileUrl,

          public_id: req.file.filename,
        },

        extracted_text: extractedText,

        ai_response: aiResponse,
      });

      res.status(201).json({
        success: true,

        data: savedResume,
      });
    } catch (error) {
      res.status(500).json({
        success: false,

        error: error.message,
      });
    }
  }
);

export default router;