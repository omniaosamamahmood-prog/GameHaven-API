import express from "express";
import { getProfileController } from "../controllers/userController.mjs";
import { isAuthenticated } from "../middlewares/authMiddleware.mjs";

const userRouter = express.Router();

userRouter.get("/profile", isAuthenticated, getProfileController);

export default userRouter;
