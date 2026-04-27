import Post from "../models/Post.js";
import User from "../models/User.js";

const populatePost = [
  { path: "author", select: "name username avatar" },
  { path: "comments.user", select: "name username avatar" }
];

export async function createPost(req, res) {
  if (!req.file) return res.status(400).json({ message: "Image is required" });
  const post = await Post.create({
    author: req.user._id,
    image: `/uploads/${req.file.filename}`,
    caption: req.body.caption || "",
    location: req.body.location || ""
  });
  await post.populate(populatePost);
  res.status(201).json({ post });
}

export async function feed(req, res) {
  const authors = [req.user._id, ...req.user.following];
  const posts = await Post.find({ author: { $in: authors } }).sort({ createdAt: -1 }).populate(populatePost);
  res.json({ posts });
}

export async function explore(req, res) {
  const posts = await Post.find({}).sort({ createdAt: -1 }).limit(60).populate(populatePost);
  res.json({ posts });
}

export async function toggleLike(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const liked = post.likes.some((id) => String(id) === String(req.user._id));
  liked ? post.likes.pull(req.user._id) : post.likes.addToSet(req.user._id);
  await post.save();
  await post.populate(populatePost);
  res.json({ liked: !liked, post });
}

export async function addComment(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!req.body.text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
  post.comments.push({ user: req.user._id, text: req.body.text.trim() });
  await post.save();
  await post.populate(populatePost);
  res.status(201).json({ post });
}

export async function toggleSave(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const saved = req.user.savedPosts.some((id) => String(id) === String(post._id));
  saved ? req.user.savedPosts.pull(post._id) : req.user.savedPosts.addToSet(post._id);
  await req.user.save();
  res.json({ saved: !saved, user: req.user.toProfile() });
}

export async function deletePost(req, res) {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.user._id });
  if (!post) return res.status(404).json({ message: "Post not found" });
  await User.updateMany({}, { $pull: { savedPosts: post._id } });
  res.json({ message: "Post deleted" });
}
