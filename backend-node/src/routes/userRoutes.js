import express from "express";
import { getProfile, searchUsers, suggestions, toggleFollow, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/search", protect, searchUsers);
router.get("/suggestions", protect, suggestions);
router.get("/:username", protect, getProfile);
router.patch("/me/profile", protect, upload.single("avatar"), updateProfile);
router.post("/:id/follow", protect, toggleFollow);

export default router;
