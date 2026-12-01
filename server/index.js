import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Application from "./models/Application.js";
import User from "./models/User.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
const JWT_SECRET = process.env.JWT_SECRET || "change-this-development-secret";
const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token)
    return res.status(401).json({ message: "Authentication required." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Session expired. Please sign in again." });
  }
};
const createToken = (user) =>
  jwt.sign(
    { userId: user._id.toString(), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8)
      return res
        .status(400)
        .json({
          message:
            "Name, email and a password of at least 8 characters are required.",
        });
    const normalized = email.toLowerCase().trim();
    if (await User.findOne({ email: normalized }))
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    const user = await User.create({
      name: name.trim(),
      email: normalized,
      password: await bcrypt.hash(password, 12),
    });
    res
      .status(201)
      .json({
        token: createToken(user),
        user: { id: user._id, name: user.name, email: user.email },
      });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    const user = await User.findOne({
      email: req.body.email?.toLowerCase().trim(),
    });
    if (
      !user ||
      !(await bcrypt.compare(req.body.password || "", user.password))
    )
      return res
        .status(401)
        .json({ message: "Email or password is incorrect." });
    res.json({
      token: createToken(user),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
app.get("/api/auth/me", auth, async (req, res) => {
  const user = await User.findById(req.user.userId).select("name email");
  if (!user) return res.status(401).json({ message: "Account not found." });
  res.json({ id: user._id, name: user.name, email: user.email });
});
app.put("/api/auth/profile", auth, async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ message: "Name is required." });
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name },
      { new: true, runValidators: true },
    ).select("name email");
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
app.get("/api/applications", auth, async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = { userId: req.user.userId };
    if (status && status !== "All") query.status = status;
    if (search)
      query.$or = [
        { company: { $regex: search, $options: "i" } },
        { role: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    res.json(
      await Application.find(query).sort({ appliedDate: -1, createdAt: -1 }),
    );
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
app.get("/api/stats", auth, async (req, res) => {
  try {
    const total = await Application.countDocuments({ userId: req.user.userId });
    const counts = await Application.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.userId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byStatus = Object.fromEntries(counts.map((x) => [x._id, x.count]));
    res.json({
      total,
      applied: byStatus.Applied || 0,
      interview: byStatus.Interview || 0,
      offer: byStatus.Offer || 0,
      rejected: byStatus.Rejected || 0,
      saved: byStatus.Saved || 0,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
app.get("/api/analytics", auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const byStatus = await Application.aggregate([
      { $match: { userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byMonth = await Application.aggregate([
      { $match: { userId, appliedDate: { $ne: null } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$appliedDate" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);
    const recent = await Application.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select("company role status updatedAt");
    res.json({ byStatus, byMonth, recent });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
app.post("/api/applications", auth, async (req, res) => {
  try {
    const item = await Application.create({
      ...req.body,
      userId: req.user.userId,
    });
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
app.put("/api/applications/:id", auth, async (req, res) => {
  try {
    const item = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      req.body,
      { new: true, runValidators: true },
    );
    if (!item)
      return res.status(404).json({ message: "Application not found" });
    res.json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
app.delete("/api/applications/:id", auth, async (req, res) => {
  try {
    const item = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!item)
      return res.status(404).json({ message: "Application not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
const port = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/job_tracker")
  .then(() => app.listen(port, () => console.log(`API listening on ${port}`)))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
