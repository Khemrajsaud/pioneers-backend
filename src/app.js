import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet"
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";


// Import routes
import noticeRoutes from './routes/notic.js';
import galleryRoutes from "./routes/gallary.js";
import newsRoutes from "./routes/news.js";
import adminRoutes from "./routes/admin.js";


dotenv.config();

const app = express();

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());
app.use(helmet());
app.use(cookieParser());



// login limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts",
});

app.use("/api/admin/login", limiter);

app.use("/api/admin",adminRoutes);

app.use("/api/notice", noticeRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/news", newsRoutes);

export default app;