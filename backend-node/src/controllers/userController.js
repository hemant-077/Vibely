import User from "../models/User.js";
import Post from "../models/Post.js";

const userSelect = "-password";

export async function updateProfile(req, res) {
  const allowed = ["name", "bio", "website"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  if (req.file) req.user.avatar = `/uploads/${req.file.filename}`;
  await req.user.save();
  res.json({ user: req.user.toProfile() });
}

export async function getProfile(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).select(userSelect);
  if (!user) return res.status(404).json({ message: "User not found" });
  const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 }).populate("author", "name username avatar");
  res.json({ user, posts });
}

export async function searchUsers(req, res) {
  const q = req.query.q || "";
  const users = await User.find({
    $or: [{ username: new RegExp(q, "i") }, { name: new RegExp(q, "i") }]
  }).limit(12).select(userSelect);
  res.json({ users });
}

export async function suggestions(req, res) {
  const users = await User.find({ _id: { $ne: req.user._id, $nin: req.user.following } }).limit(5).select(userSelect);
  res.json({ users });
}

export async function toggleFollow(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot follow yourself" });

  const already = req.user.following.some((id) => String(id) === String(target._id));
  if (already) {
    req.user.following.pull(target._id);
    target.followers.pull(req.user._id);
  } else {
    req.user.following.addToSet(target._id);
    target.followers.addToSet(req.user._id);
  }

  await Promise.all([req.user.save(), target.save()]);
  res.json({ following: !already, user: req.user.toProfile(), target });
}
