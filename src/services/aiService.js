const {
  GoogleGenerativeAI,
} = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const parseAiJson = (response) => {
  const cleanedResponse = response
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanedResponse);
};

const extractResumeData = async (
  resumeText
) => {
  const prompt = `
You are an expert ATS resume parser.

Extract resume information and return ONLY valid JSON.

Rules:
- Do not add markdown
- Do not add explanation
- If field missing return null
- Normalize phone numbers
- Extract all skills properly

JSON Format:

{
  "name": "",
  "email": "",
  "phone": "",
  "location": "",
  "summary": "",
  "skills": [],
  "experience": [
    {
      "company": "",
      "role": "",
      "duration": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "year": ""
    }
  ],
  "projects": [
    {
      "name": "",
      "description": "",
      "technologies": []
    }
  ]
}

Resume Text:
${resumeText}
`;

  const result =
    await model.generateContent(prompt);

  const response =
    await result.response.text();

  return parseAiJson(response);
};

const analyzeResumeAgainstJD = async (
  resumeText,
  jobDescription
) => {
  const prompt = `
You are an expert ATS (Applicant Tracking System) analyst and resume coach.

Compare the candidate resume against the job description.
Return ONLY valid JSON (no markdown, no explanation).

Rules:
- ats_score must be a number from 0 to 100 (integer)
- Score based on: skills match, experience relevance, education fit, keywords from JD present in resume
- suggestions must be actionable and specific (what to add/change on the resume)
- If a field is missing, use null or empty array as appropriate

JSON Format:

{
  "resume": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "summary": "",
    "skills": [],
    "experience": [
      {
        "company": "",
        "role": "",
        "duration": "",
        "description": ""
      }
    ],
    "education": [
      {
        "institution": "",
        "degree": "",
        "year": ""
      }
    ],
    "projects": [
      {
        "name": "",
        "description": "",
        "technologies": []
      }
    ]
  },
  "ats_score": 0,
  "match_analysis": {
    "matched_skills": [],
    "missing_skills": [],
    "matched_keywords": [],
    "missing_keywords": [],
    "experience_match": "good|partial|poor",
    "education_match": "good|partial|poor",
    "summary": "Brief 1-2 sentence overview of how well the resume fits this JD"
  },
  "suggestions": [
    {
      "category": "skills|experience|summary|keywords|education|projects",
      "priority": "high|medium|low",
      "suggestion": "Specific improvement the candidate should make on their resume"
    }
  ]
}

Job Description:
${jobDescription}

Resume Text:
${resumeText}
`;

  const result = await model.generateContent(prompt);
  const response = await result.response.text();

  return parseAiJson(response);
};

module.exports = {
  extractResumeData,
  analyzeResumeAgainstJD,
};