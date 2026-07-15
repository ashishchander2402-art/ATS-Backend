const fs = require("fs");

const {
  extractTextFromFile,
  extractTextFromBuffer,
} = require("../services/parserService");

const {
  extractResumeData,
  analyzeResumeAgainstJD,
} = require("../services/aiService");
const Resume = require("../models/Resume");
const cloudinary = require("../config/cloudinary");

const formatResumeResponse = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };

  delete obj.extracted_text;
  delete obj.ats_score;
  delete obj.suggestions;
  delete obj.parse_history;

  return obj;
};

const parseResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required",
      });
    }

    // Extract text
    const resumeText =
      await extractTextFromFile(req.file);

    // AI extraction
    const extractedData =
      await extractResumeData(resumeText);

    // Delete uploaded file
    fs.unlinkSync(req.file.path);

    return res.status(200).json({
      success: true,
      data: extractedData,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const uploadResumeToCloudinary = async (
  file
) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "resumes",
        resource_type: "raw",
        public_id: `${Date.now()}-${file.originalname}`,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });

const parseAndSaveResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required",
      });
    }

    const jobDescription =
      req.body.jobDescription ||
      req.body.jd ||
      "";

    if (!jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Job description is required (field: jobDescription or jd)",
      });
    }

    const resumeText =
      await extractTextFromBuffer(
        req.file.buffer,
        req.file.mimetype
      );

    const analysis = await analyzeResumeAgainstJD(
      resumeText,
      jobDescription.trim()
    );

    const cloudinaryFile =
      await uploadResumeToCloudinary(req.file);

    const resumeData = {
      resume_file: {
        url: cloudinaryFile.secure_url,
        public_id: cloudinaryFile.public_id,
        original_name: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
      job_description: jobDescription.trim(),
      extracted_text: resumeText,
      ai_response: analysis,
    };

    if (req.user?.userId) {
      resumeData.userId = req.user.userId;
    }

    const savedResume = await Resume.create(resumeData);

    return res.status(201).json({
      success: true,
      message: req.user?.userId
        ? "Resume analyzed and saved to your account"
        : "Resume analyzed against JD and saved successfully",
      data: formatResumeResponse(savedResume),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getResumeHistory = async (req, res) => {
  try {
    const resumes = await Resume.find({
      userId: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .select(
        "_id userId resume_file job_description ai_response createdAt updatedAt"
      );

    return res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes.map(formatResumeResponse),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Public: return all saved resume parse results (no auth required).
 */
const getAllParsedResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({})
      .sort({ createdAt: -1 })
      .select(
        "_id userId resume_file job_description ai_response createdAt updatedAt"
      );

    return res.status(200).json({
      success: true,
      message: "All resume parsed data fetched successfully",
      count: resumes.length,
      data: resumes.map(formatResumeResponse),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatResumeResponse(resume),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const reparseResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(
      req.params.id
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    if (!resume.extracted_text) {
      return res.status(400).json({
        success: false,
        message:
          "No extracted text available to reparse",
      });
    }

    if (!resume.job_description) {
      return res.status(400).json({
        success: false,
        message:
          "No job description stored for this resume. Re-upload with a JD or update the record.",
      });
    }

    const analysis = await analyzeResumeAgainstJD(
      resume.extracted_text,
      resume.job_description
    );

    resume.ai_response = analysis;

    await resume.save();

    return res.status(200).json({
      success: true,
      message: "Resume reparsed successfully",
      data: formatResumeResponse(resume),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  parseResume,
  parseAndSaveResume,
  getResumeHistory,
  getAllParsedResumes,
  getResumeById,
  reparseResumeById,
};