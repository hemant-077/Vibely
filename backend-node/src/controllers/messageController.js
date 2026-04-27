import Message from "../models/Message.js";

export async function inbox(req, res) {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }]
  })
    .sort({ createdAt: -1 })
    .populate("sender receiver", "name username avatar");
  const unreadCount = await Message.countDocuments({ receiver: req.user._id, read: false });
  res.json({ messages, unreadCount });
}

export async function sendMessage(req, res) {
  if (!req.body.receiver || !req.body.text?.trim()) return res.status(400).json({ message: "Receiver and message are required" });
  const message = await Message.create({ sender: req.user._id, receiver: req.body.receiver, text: req.body.text.trim() });
  await message.populate("sender receiver", "name username avatar");
  res.status(201).json({ message });
}

export async function unreadCount(req, res) {
  const count = await Message.countDocuments({ receiver: req.user._id, read: false });
  res.json({ count });
}

export async function markConversationRead(req, res) {
  await Message.updateMany(
    { sender: req.params.userId, receiver: req.user._id, read: false },
    { $set: { read: true } }
  );
  const count = await Message.countDocuments({ receiver: req.user._id, read: false });
  res.json({ count });
}
