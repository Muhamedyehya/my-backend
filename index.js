import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import adRoute from "./routes/adRoute.js";

dotenv.config();

const app = express();

// Connect to MongoDB (log clearer)
connectDB()
  .then(() => console.log("MongoDB Connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err);
    // Optional: if DB is critical, exit so service restarts and you get alerted
    // process.exit(1);
  });

// ضع هذا مكان app.use(cors());
const rawAllowed = process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || "";
const ALLOWED_ORIGINS = rawAllowed ? rawAllowed.split(",").map(s => s.trim()).filter(Boolean) : [];
console.log("Allowed CORS origins:", ALLOWED_ORIGINS);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  console.log("Incoming Origin:", origin);
  // Allow non-browser requests (curl/postman) where origin is undefined
  if (!origin) return next();

  if (ALLOWED_ORIGINS.length && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
      return res.sendStatus(204);
    }
    return next();
  }

  console.warn("Blocked CORS origin:", origin);
  // respond with 403 for disallowed origins
  return res.status(403).json({ error: "CORS blocked" });
});

app.use(express.json({ limit: "10mb" }));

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
  // Optional: process.exit(1);
});

