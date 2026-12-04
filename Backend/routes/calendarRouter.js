import express from "express";
import { verifyToken } from "../middlewares/authMiddleware.js";
import { getCalendar, createEvent } from "../controllers/calendar.js";

const calendarRouter = express.Router();
calendarRouter.get("/", verifyToken, getCalendar);
calendarRouter.post("/", verifyToken, createEvent);
export default calendarRouter;
