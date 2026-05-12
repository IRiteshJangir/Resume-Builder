import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Resume from "../models/Resume.js";
 
const generateToken = (userId) => {
    const token = jwt.sign({userId},process.env.JWT_SECRET, { expiresIn: '7d' });
    return token;
}

// controller for user registration
//Post : /api/user/register
export const registerUser = async (req,res) => {
    
    try {
        
        const { name , email , password} = req.body;
        // check if required fields are present
        if (!name || !email || !password)
        {
            return res.status(400).json({ message: "Missing required fields"});   
        }

        // check if user already exists
        const user = await User.findOne({ email })
        if (user)
        {
            return res.status(400).json({ message: "User already exists"});   
          
        }
        // create new user

        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await User.create({
            name, email,
            password: hashedPassword
        })

        // return success response
        const token = generateToken(newUser._id);
        newUser.password = undefined;

        return res.status(201).json({message : "User registered successfully",token,user:newUser});   

    } catch (error) {
        
        return  res.status(400).json({ message:error.message});
        
    }

}

// controller for user registration
//Post : /api/user/login
 
export const loginUser = async (req,res) => {
    
    try {
        
        const {email , password} = req.body;
     
        // check if user already exists
        const user = await User.findOne({ email })
        if (!user)
        {
            return res.status(400).json({ message: "Invalid email or password"});   
          
        }

        // check if password matches
        if (!user.comparePassword(password))
        {
            return res.status(400).json({ message: "Invalid email or password"});
        }

        //return success response
        const token = generateToken(user._id);
        user.password = undefined;

        return res.status(200).json({message : "login successfully", token,user});   

    } catch (error) {
        
        return  res.status(400).json({ message:error.message});
        
    }

}

// controller for getting user by ID
//Get : /api/user/data

export const getUSerById = async (req,res) => {
    
    try {
        
        const userId = req.userId;

        // check if user already exists
        const user = await User.findById(userId)
        if (!user)
        {
            return  res.status(404).json({ message:"User not found"});
        }

        // return user
        user.password = undefined;

        return res.status(201).json({user});   

    } catch (error) {
        
        return  res.status(400).json({ message:error.message});
        
    }

}


// controller for getting userResume details
//Get : /api/users/resume

export const getUserResume = async (req, res) => { 
    try {

        const userId = req.userId;

        // return user resumes 
        const resume = await Resume.find({ userId });
        
        return res.status(200).json({resume});

        
    } catch (error) {
        return  res.status(400).json({ message:error.message});
        
    }
}

// get user resume by Id
// Get : /api/resume/get

//   export const getResumeById = async (req, res) => { 
//     try {

//         const userId = req.userId;
//         const { resumeId } = req.params;

//         const resume = await Resume.findOne({userId,_id:resumeId})
        
//         return res.status(200).json({ message:"Resumes deleted successfully"});

        
//     } catch (error) {
//         return  res.status(400).json({ message:error.message});
        
//     }
// }
 