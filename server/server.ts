import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import morgan from "morgan";

import connectDB from "./configs/db.js";
import AuthRouter from "./routes/auth.route.js";
import ThumbnailRouter from "./routes/thumbnail.route.js";
import UserRouter from "./routes/user.route.js";

import { protect } from "./middlewares/auth.js";

declare module "express-session" {
  interface SessionData {
    isLoggedIn: boolean;
    userId: string;
  }
}

await connectDB();
const app = express();

const port = process.env.PORT || 3000;

app.use(morgan("dev"));
app.use(
  cors({
    origin: [
      "http://localhost:5173/",
      "http://localhost:2005",
      "http://localhost:3000",
    ],
    credentials: true,
  }),
);

app.use(
  session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60, // 1 hr
    },
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI as string,
      collectionName: "sessions",
    }),
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.json("Server is Live!");
});

// app.use("/api/auth", (await import("./routes/auth.route.js")).default);
app.use("/api/auth", AuthRouter);
app.use("/api/thumbnail", protect, ThumbnailRouter);
app.use("/api/user", protect, UserRouter);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
