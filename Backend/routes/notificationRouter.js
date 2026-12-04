import express from "express";
import { verifyToken } from "../middlewares/authMiddleware.js";
import {
  getNotifications,
  markNotificationRead,
  markAllRead,
} from "../controllers/notification.js";

const notificationRouter = express.Router();
notificationRouter.get("/", verifyToken, getNotifications);
notificationRouter.patch("/read-all", verifyToken, markAllRead);
notificationRouter.patch("/:id/read", verifyToken, markNotificationRead);
export default notificationRouter;
