import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// controller for enhancing a resume's professional summary
//POST : /api/ai/enhance-pro-sum

export const enhanceProfessionalSummary = async (req, res) => {
  try {
    const { userContent } = req.body;
    console.log("Received userContent:", userContent);
    console.log("Request headers:", req.headers);
    console.log("Request userId:", req.userId);

    if (!userContent || userContent.trim() === "") {
      return res
        .status(400)
        .json({ message: "Professional summary content is required" });
    }

    // Check if environment variables are set
    if (!process.env.GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY is not set");
      return res.status(500).json({ message: "AI service not configured" });
    }

    if (!process.env.OPENAI_MODEL) {
      console.error("OPENAI_MODEL is not set");
      return res.status(500).json({ message: "AI model not configured" });
    }

    console.log("Calling AI API with model:", process.env.OPENAI_MODEL);
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content:
            "you are expert in resume writing. Your task is to enhance the professional summary of a resume.The summary should be 1-2 sentence also highlighting key skills,experience and career objectives. Make it compelling and ATS_friedly.and only return text no options or anythingelse.",
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const enhaceContent = response.choices[0]?.message?.content;

    if (!enhaceContent) {
      return res.status(400).json({
        message: "Failed to generate enhanced summary. Please try again.",
      });
    }

    return res.status(200).json({ enhaceContent });
  } catch (error) {
    console.error("Error enhancing professional summary:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      response: error.response?.data,
    });
    return res.status(400).json({
      message: error.message || "Failed to enhance professional summary",
    });
  }
};

// controller for enhancing a resume's job descriptions
//POST : /api/ai/enhance-job-desc

export const enhanceJobDescription = async (req, res) => {
  try {
    const { userContent } = req.body;
    console.log("Received userContent:", userContent);

    if (!userContent || userContent.trim() === "") {
      return res
        .status(400)
        .json({ message: "Job description content is required" });
    }

    console.log("Calling AI API for job description...");
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are an expert in resume writting. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibilities and achievements. Use action verbs and quantfiable results where possible . Make it ATS-friendly. and only return text no options or anything else",
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const enhanceContent = response.choices[0]?.message?.content;

    if (!enhanceContent) {
      return res.status(400).json({
        message:
          "Failed to generate enhanced job description. Please try again.",
      });
    }

    return res.status(200).json({ enhanceContent });
  } catch (error) {
    console.error("Error enhancing job description:", error);
    return res
      .status(400)
      .json({ message: error.message || "Failed to enhance job description" });
  }
};

// controller for  uploading a resume to the database
//POST : /api/ai/upload-resume

export const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;

    const userId = req.userId;
    console.log("userId:", req.userId);
    console.log("title:", title);
    console.log("resumeText length:", resumeText?.length);

    if (!resumeText || resumeText.trim() === "") {
      return res
        .status(400)
        .json({ message: "Resume text is empty. Please upload a valid PDF." });
    }

    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Resume title is required." });
    }

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated." });
    }

    const systemPrompt =
      "you are an expert AI Agent to extract data from resume.";
    const userPrompt = `extract data from this resume: ${resumeText}
        provide data in the following JSON format with no additional text before or after:
        {
        professional_summary: { type: String, default: '' },
        skills: [{ type: String, }],
        personal_info: {
        image: { type: String, default: '' },
        full_name: { type: String, default: '' },
        profession: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        website: { type: String, default: '' },
    },
    experiences: [{
        company: { type: String },
        position: { type: String },
        start_date: { type: String } ,
        end_date: { type: String},
        description: { type: String},
        is_current: { type: Boolean},
    }],
    projects: [{
        name: { type: String },
        type: { type: String },
        description: { type: String },
    }],

    education: [{
        institution: { type: String },
        degree: { type: String },
        field: { type: String },
        graduation_date: { type: String },
        gpa: { type: String },
    }],}
        `;

    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const extractedData = response.choices[0]?.message?.content;
    console.log("AI raw response:", extractedData);

    if (!extractedData) {
      return res
        .status(400)
        .json({ message: "AI failed to extract data. Please try again." });
    }

    let parsedData;
    try {
      parsedData = JSON.parse(extractedData);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("Raw response that failed to parse:", extractedData);
      return res
        .status(400)
        .json({ message: "Failed to parse AI response. Please try again." });
    }

    const newResume = await Resume.create({ userId, title, ...parsedData });
    return res.json({ resumeId: newResume._id });
  } catch (error) {
    console.error("Upload resume error:", error);
    return res
      .status(400)
      .json({ message: error.message || "Failed to upload resume." });
  }
};
