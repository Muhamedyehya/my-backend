import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import adRoute from "./routes/adRoute.js";

dotenv.config();
const app = express();

/**
 * CORS setup
 * - Read allowed origins from env ALLOWED_ORIGINS (comma separated) OR single FRONTEND_URL.
 * - If the incoming Origin matches an allowed origin, allow it. Also allow no-origin requests (curl, Postman).
 */
const rawAllowed = process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || "";
const ALLOWED_ORIGINS = rawAllowed
  ? rawAllowed.split(",").map(s => s.trim()).filter(Boolean)
  : [];

// Debug log to verify at startup
console.log("Allowed CORS origins:", ALLOWED_ORIGINS.length ? ALLOWED_ORIGINS : "(none configured)");

app.use(cors({
  origin: function(origin, callback) {
    // origin === undefined -> same-origin or curl/postman (allow)
    if (!origin) return callback(null, true);

    // If no allowed list configured, deny (safer) — you can switch to allow all for quick test.
    if (ALLOWED_ORIGINS.length === 0) {
      console.warn("No ALLOWED_ORIGINS configured. Blocking cross-origin requests.");
      return callback(new Error("CORS not configured"));
    }

    // If origin is in allowed list, allow it
    if (ALLOWED_ORIGINS.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    // Not allowed
    console.warn("Blocked CORS origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Optionally respond to OPTIONS for all routes (ensures preflight always handled)
app.options('*', cors());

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
