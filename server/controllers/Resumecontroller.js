import imageKit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";
import fs from "fs";

// controller for creating new resume
// post : /api/resume/create

export const createResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { title } = req.body;

    // create new resume
    const newResume = await Resume.create({ userId, title });

    //return success response
    return res
      .status(201)
      .json({ message: "Resume created successfully", resume: newResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// controller for deleting userResume
//Delete : /api/resume/delete

export const deleteResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    await Resume.findOneAndDelete({ userId, _id: resumeId });

    return res.status(200).json({ message: "Resume deleted succesfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// get resume by id
// Get : /api/resume/get

export const getResumeById = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ userId, _id: resumeId });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    resume.__v = undefined;
    resume.createdAt = undefined;
    resume.updatedAt = undefined;
    return res.status(200).json({ resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// get resume by id public
// Get : /api/resume/public

export const getPublicResumeById = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await Resume.findOne({ public: true, _id: resumeId });
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    return res.status(200).json({ resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// controller for updating resume
// put : /api/resumes/update

// export const updateResume = async (req, res) => {
//     try {

//         const userId = req.userId;

//         const {resumeId , resumeData, removeBackground} = req.body
//         const image = req.file;

//         // Validate required fields
//         if (!resumeId || !resumeData) {
//             return res.status(400).json({ message: "resumeId and resumeData are required" });
//         }

//         let resumeDataCopy;
//         if (typeof resumeData === 'string') {
//             try {
//                 resumeDataCopy = JSON.parse(resumeData);
//             } catch (parseError) {
//                 return res.status(400).json({ message: "Invalid resumeData JSON: " + parseError.message });
//             }
//         } else {
//             resumeDataCopy = structuredClone(resumeData);
//         }

//         if (image) {
//             const imageBufferData = fs.createReadStream(image.path);

//             const response = await imageKit.files.upload({
//                 file: imageBufferData,
//                 fileName: 'resume.png',
//                 folder: "user-resumes",
//                 transformation: {
//                      pre: "w-300,h-300, fo-face,z-0.75" + (removeBackground ? ',e-bgremove':'')
//                  }
//             });

//             // Ensure personal_info exists
//             if (!resumeDataCopy.personal_info) {
//                 resumeDataCopy.personal_info = {};
//             }
//             resumeDataCopy.personal_info.image = response.url;
//         }

//         const resume = await Resume.findByIdAndUpdate(resumeId, resumeDataCopy, {new: true})

//         if (!resume) {
//             return res.status(404).json({ message: "Resume not found" });
//         }

//         return res.status(200).json({message: "Saved Successfully", resume})

//     } catch (error) {
//         console.error('updateResume error:', error);
//         return res.status(400).json({ message: error.message});

//     }
// }

export const updateResume = async (req, res) => {
  try {
    const userId = req.userId;

    const { resumeId, resumeData, removeBackground, title, resumeText } =
      req.body;
    const image = req.file;

    let resumeDataCopy = JSON.parse(resumeData);

    if (image) {
      const imageBufferData = fs.createReadStream(image.path);

      const response = await imageKit.files.upload({
        file: imageBufferData,
        fileName: "resume.png",
        folder: "user-resumes",
        transformation: {
          pre:
            "w-300,h-300, fo-face,z-0.75" +
            (removeBackground ? ",e-bgremove" : ""),
        },
      });
      resumeDataCopy.personal_info.image = response.url;
    }

    const resume = await Resume.findByIdAndUpdate(resumeId, resumeDataCopy, {
      new: true,
    });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({ message: "Saved Successfully", resume });
  } catch (error) {
    console.error("updateResume error:", error);
    return res.status(400).json({ message: error.message });
  }
};
