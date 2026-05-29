import express from "express";
import { protect } from "../middlewares/auth.js";
import {
  deleteThumbnail,
  generateThumbnail,
} from "../controller/thumbnail.controller.js";

const ThumbnailRouter = express.Router();

ThumbnailRouter.post("/generate", generateThumbnail);
ThumbnailRouter.delete("/delete/:id", deleteThumbnail);

export default ThumbnailRouter;
