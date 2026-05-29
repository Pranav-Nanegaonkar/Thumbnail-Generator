import express from "express";
import {
  getThumbnailById,
  getUsersThumbnails,
} from "../controller/user.controller.js";

const UserRouter = express.Router();

UserRouter.get("/thumbnails", getUsersThumbnails);
UserRouter.get("/thumbnails/:id", getThumbnailById);

export default UserRouter;
