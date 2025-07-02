import catchAsync from "../utils/catchAsync.mjs";
import AppError from "../utils/appError.mjs";
import User from "../models/User.mjs";

export const getProfileController = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id).select("-password");
  if (!user) {
    return next(new AppError("User not found", 404));
  }
  res.status(200).json(user);
});
