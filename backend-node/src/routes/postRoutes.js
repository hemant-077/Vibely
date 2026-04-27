import express from "express";
import { addComment, createPost, deletePost, explore, feed, toggleLike, toggleSave } from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/feed", protect, feed);
router.get("/explore", protect, explore);
router.post("/", protect, upload.single("image"), createPost);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/comments", protect, addComment);
router.post("/:id/save", protect, toggleSave);
router.delete("/:id", protect, deletePost);

export default router;
