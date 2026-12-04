import db from "../config/db.js";
import { ADMIN } from "../utils/roles.js";

export async function ensureClassMember(req, res, next) {
  try {
    const classId =
      req.params.class_id ||
      req.params.classId ||
      req.body.class_id ||
      req.body.classId;

    if (!classId) return next();
    if (req.user?.role === ADMIN) return next();

    const [rows] = await db.query(
      `SELECT class_id FROM classroom
       WHERE class_id = ? AND instructor_id = ?
       UNION
       SELECT class_id FROM classroom_members
       WHERE class_id = ? AND user_id = ?`,
      [classId, req.user.id, classId, req.user.id]
    );

    if (!rows.length) {
      return res.status(403).json({ error: "You are not a member of this class." });
    }
    next();
  } catch (err) {
    console.error("Class membership check failed:", err);
    res.status(500).json({ error: "Failed to verify class access" });
  }
}

export async function ensureInstructorOfClass(req, res, next) {
  try {
    const classId =
      req.params.class_id ||
      req.params.classId ||
      req.body.class_id ||
      req.body.classId;

    if (req.user?.role === ADMIN) return next();

    if (!classId) {
      return res.status(400).json({ error: "Class ID is required" });
    }

    const [rows] = await db.query(
      `SELECT class_id FROM classroom WHERE class_id = ? AND instructor_id = ?`,
      [classId, req.user.id]
    );

    if (!rows.length) {
      return res.status(403).json({ error: "Only the class instructor can perform this action." });
    }
    next();
  } catch (err) {
    console.error("Instructor check failed:", err);
    res.status(500).json({ error: "Failed to verify instructor access" });
  }
}
