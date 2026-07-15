const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },

    resume_file: {
      url: String,
      public_id: String,
      original_name: String,
      mimetype: String,
      size: Number,
    },

    job_description: String,

    // kept in DB for reparse; omitted from API responses
    extracted_text: String,

    ai_response: {
      type: Object,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "Resume",
  resumeSchema
);