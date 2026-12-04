import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["farmer", "admin"], default: "farmer" }
}, { timestamps: true }));

const Farm = mongoose.model("Farm", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: String, location: String, size: Number, soilType: String
}, { timestamps: true }));

const Crop = mongoose.model("Crop", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  farm: String, name: String, area: Number, plantedOn: String, status: { type: String, default: "Growing" }
}, { timestamps: true }));

const Alert = mongoose.model("Alert", new mongoose.Schema({
  title: String, message: String, type: { type: String, default: "Pest" }, createdAt: { type: Date, default: Date.now }
}));

const Order = mongoose.model("Order", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  item: String, quantity: Number, status: { type: String, default: "Pending" }
}, { timestamps: true }));

const Post = mongoose.model("Post", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  author: String, title: String, message: String
}, { timestamps: true }));

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Please log in first." });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: "Session expired. Please log in again." }); }
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access only." });
  next();
}

app.get("/api/health", (req, res) => res.json({ message: "AgriTech API is running" }));

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "All fields are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must contain at least 6 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "Email already registered." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ message: "Could not create account." }); }
});

app.post("/api/auth/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
    return res.status(401).json({ message: "Invalid email or password." });
  const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

app.get("/api/dashboard", auth, async (req, res) => {
  const [farms, crops, orders, posts] = await Promise.all([
    Farm.countDocuments({ user: req.user.id }), Crop.countDocuments({ user: req.user.id }),
    Order.countDocuments({ user: req.user.id }), Post.countDocuments()
  ]);
  res.json({ farms, crops, orders, communityPosts: posts });
});

app.get("/api/farms", auth, async (req, res) => res.json(await Farm.find({ user: req.user.id }).sort({ createdAt: -1 })));
app.post("/api/farms", auth, async (req, res) => {
  const farm = await Farm.create({ ...req.body, user: req.user.id });
  res.status(201).json(farm);
});
app.put("/api/farms/:id", auth, async (req, res) => {
  const farm = await Farm.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
  if (!farm) return res.status(404).json({ message: "Farm not found." });
  res.json(farm);
});
app.delete("/api/farms/:id", auth, async (req, res) => {
  const farm = await Farm.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!farm) return res.status(404).json({ message: "Farm not found." });
  res.json({ message: "Farm deleted." });
});

app.get("/api/crops", auth, async (req, res) => res.json(await Crop.find({ user: req.user.id }).sort({ createdAt: -1 })));
app.post("/api/crops", auth, async (req, res) => res.status(201).json(await Crop.create({ ...req.body, user: req.user.id })));
app.put("/api/crops/:id", auth, async (req, res) => {
  const crop = await Crop.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
  if (!crop) return res.status(404).json({ message: "Crop not found." });
  res.json(crop);
});
app.delete("/api/crops/:id", auth, async (req, res) => {
  const crop = await Crop.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!crop) return res.status(404).json({ message: "Crop not found." });
  res.json({ message: "Crop deleted." });
});

app.get("/api/alerts", auth, async (req, res) => {
  if (await Alert.countDocuments() === 0) await Alert.insertMany([
    { title: "Fall armyworm watch", message: "Inspect maize leaves regularly for feeding damage.", type: "Pest" },
    { title: "Irrigation reminder", message: "Check soil moisture before the next irrigation cycle.", type: "Farm tip" },
    { title: "Weather advisory", message: "Protect young plants during heavy rain or strong winds.", type: "Weather" }
  ]);
  res.json(await Alert.find().sort({ createdAt: -1 }));
});
app.get("/api/weather", auth, async (req, res) => {
  try {
    const lat = Number(req.query.lat || 28.15), lon = Number(req.query.lon || 77.33);
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`);
    if (!response.ok) throw new Error("Weather service unavailable");
    res.json(await response.json());
  } catch { res.status(503).json({ message: "Weather data is temporarily unavailable. Please try again later." }); }
});

app.get("/api/orders", auth, async (req, res) => res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 })));
app.post("/api/orders", auth, async (req, res) => res.status(201).json(await Order.create({ ...req.body, user: req.user.id })));
app.get("/api/community", auth, async (req, res) => res.json(await Post.find().sort({ createdAt: -1 }).limit(50)));
app.post("/api/community", auth, async (req, res) => res.status(201).json(await Post.create({ ...req.body, user: req.user.id, author: req.user.name })));

app.get("/api/admin/users", auth, adminOnly, async (req, res) => res.json(await User.find().select("-password").sort({ createdAt: -1 })));
app.get("/api/admin/stats", auth, adminOnly, async (req, res) => {
  const [users, farms, crops, orders] = await Promise.all([User.countDocuments(), Farm.countDocuments(), Crop.countDocuments(), Order.countDocuments()]);
  res.json({ users, farms, crops, orders });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
