import db from "../../config/db.js";
import { canManageClass, ADMIN } from "../../utils/roles.js";

export const createTopic = async (req, res) => {
  const { class_id } = req.params;
  const { title } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Title is required" });
  if (!canManageClass(req.user)) {
    return res.status(403).json({ message: "Only instructors can create topics" });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO class_topic (class_id, title, created_by) VALUES (?, ?, ?)`,
      [class_id, title.trim(), req.user.id]
    );
    res.status(201).json({ topic_id: result.insertId, title: title.trim() });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Topic already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Failed to create topic" });
  }
};

export const getTopics = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT topic_id, title, created_at FROM class_topic WHERE class_id = ? ORDER BY title`,
      [req.params.class_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch topics" });
  }
};

export const deleteTopic = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT created_by FROM class_topic WHERE topic_id = ?", [
      req.params.topic_id,
    ]);
    if (!rows.length) return res.status(404).json({ message: "Topic not found" });
    if (rows[0].created_by !== req.user.id && req.user.role !== ADMIN) {
      return res.status(403).json({ message: "Access denied" });
    }
    await db.query("DELETE FROM class_topic WHERE topic_id = ?", [req.params.topic_id]);
    res.json({ message: "Topic deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete topic" });
  }
};
