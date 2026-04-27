import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Post from "../models/Post.js";

const people = [
  {
    name: "Aarav Sharma",
    username: "aarav",
    email: "aarav@example.com",
    bio: "Street photographer | Delhi cafes and weekend reels",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    website: "https://aarav.example.com"
  },
  {
    name: "Meera Kapoor",
    username: "meera",
    email: "meera@example.com",
    bio: "Travel, food, and tiny moments from Mumbai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    website: "https://meera.example.com"
  },
  {
    name: "Kabir Singh",
    username: "kabir",
    email: "kabir@example.com",
    bio: "Fitness creator | morning runs | clean meals",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    website: "https://kabir.example.com"
  }
];

const images = [
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1494783367193-149034c05e8f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80"
];

await connectDB();
await Promise.all([User.deleteMany({}), Post.deleteMany({})]);

const users = [];
for (const person of people) {
  users.push(await User.create({ ...person, password: "password123" }));
}

for (let i = 0; i < users.length; i += 1) {
  await Post.create({ author: users[i]._id, image: images[i], caption: `Hello from ${users[i].username}`, likes: users.slice(0, i).map((u) => u._id) });
}

users[0].following = [users[1]._id, users[2]._id];
users[1].followers = [users[0]._id];
users[2].followers = [users[0]._id];
await Promise.all(users.map((user) => user.save()));

console.log("Seeded demo users. Login with aarav@example.com / password123");
await mongoose.disconnect();
