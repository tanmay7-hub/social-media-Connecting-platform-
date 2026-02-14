import { Router } from "express";
import {
  login,
  register,
  updateUserProfile,
  uploadProfilePicture,
  getUserAndProfile,
  getAllUsers,
  updateProfileData,
  downloadResume,
  connectionReq,
  getMyConnection,
  acceptConnection
} from "../controllers/user.controller.js";
import multer from "multer";
const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage: storage });
router
  .route("/update-profile")
  .post(upload.single("profile-picture"), uploadProfilePicture);
router.route("/register").post(register);
router.route("/login").post(login);
router.route("/user_update").post(updateUserProfile);
router.route("/update_profile_data").post(updateProfileData);
router.route("/user/get_user_and_profile").get(getUserAndProfile);
router.route("/user/get_all_users").get(getAllUsers);
router.route("/user/download_resume").get(downloadResume);
router.route("/user/send_connection_request").post(connectionReq);
router.route("/user/get_my_connection").get(getMyConnection);
router.route("/user/accept_connection").post(acceptConnection);
export default router;
