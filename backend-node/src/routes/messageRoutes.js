import express from "express";
import { inbox, markConversationRead, sendMessage, unreadCount } from "../controllers/messageController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/unread-count", protect, unreadCount);
router.get("/", protect, inbox);
router.post("/", protect, sendMessage);
router.patch("/:userId/read", protect, markConversationRead);

export default router;
