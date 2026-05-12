import express from 'express';
import { getUSerById, getUserResume, loginUser, registerUser } from '../controllers/userControllers.js';
import protect from '../middlewares/authMiddleWare.js';



const userRouter = express.Router();

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);
userRouter.get('/data',protect,getUSerById)
userRouter.get('/resumes',protect, getUserResume)

export default userRouter;