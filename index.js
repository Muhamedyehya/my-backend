import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import adRoute from "./routes/adRoute.js";

dotenv.config();

const app = express();

// CORS — استعمل متغير بيئة FRONTEND_URL
const FRONTEND_URL = process.env.FRONTEND_URL || "https://aqarjed.com";
// لو تريد دعم www أيضًا استخدم مصفوفة بدل السطر أعلاه
// const ALLOWED_ORIGINS = ["https://aqarjed.com", "https://www.aqarjed.com"];

app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));

// Connect to MongoDB (log clearer)
connectDB()
  .then(() => console.log("MongoDB Connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

app.get("/", (req, res) => res.send("API is running"));

// Routes
app.use("/api/auth", authRoute);
app.use("/api/ads", adRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Handle unexpected errors (recommended)
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception thrown:", err);
});
