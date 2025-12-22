import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import adRoute from "./routes/adRoute.js";

dotenv.config();

const app = express();

/* =========================
   Connect to MongoDB
========================= */
connectDB()
  .then(() => console.log("MongoDB Connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

/* =========================
   CORS (FULL CONTROL VERSION)
========================= */
const rawAllowed = process.env.ALLOWED_ORIGINS || "";
const ALLOWED_ORIGINS = rawAllowed
  .split(",")
  .map(o => o.trim())
  .filter(Boolean);

console.log("Allowed CORS origins:", ALLOWED_ORIGINS);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  console.log("Incoming Origin:", origin);

  // requests without origin (server-to-server, curl, etc.)
  if (!origin) return next();

  // 1️⃣ exact match from env
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  // 2️⃣ allow any *.vercel.app (preview & production)
  else {
    try {
      const url = new URL(origin);
      if (url.hostname.endsWith(".vercel.app")) {
        res.setHeader("Access-Control-Allow-Origin", origin);
      } else {
        console.warn("Blocked CORS origin:", origin);
        return res.status(403).json({ error: "CORS blocked" });
      }
    } catch {
      return res.status(403).json({ error: "CORS blocked" });
    }
  }

  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,DELETE,OPTIONS"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

/* =========================
   Body Parser
========================= */
app.use(express.json({ limit: "10mb" }));

/* =========================
   Routes
========================= */
app.get("/", (req, res) => res.send("API is running"));

app.use("/api/auth", authRoute);
app.use("/api/ads", adRoute);

/* =========================
   Server
========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

/* =========================
   Error Safety
========================= */
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});
