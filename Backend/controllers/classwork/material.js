import db from "../../config/db.js";
import { ADMIN, canManageClass } from "../../utils/roles.js";
import { notifyUsers } from "../../utils/notify.js";

function materialTypeFromFile(file) {
  const mime = file?.mimetype || "";
  const name = (file?.originalname || "").toLowerCase();
  if (mime.includes("pdf") || name.endsWith(".pdf")) return "PDF";
  if (mime.includes("video") || /\.(mp4|mov|webm)$/.test(name)) return "Video";
  if (mime.includes("presentation") || /\.(ppt|pptx)$/.test(name)) return "Slide";
  if (mime.includes("word") || mime.includes("text") || /\.(doc|docx|txt)$/.test(name))
    return "Document";
  return "Other";
}

export const postMaterial = async (req, res) => {
  const classId = req.params.class_id;
  const { title, topic } = req.body;
  const file = req.file;

  if (!canManageClass(req.user)) {
    return res.status(403).json({ message: "Only instructors can upload materials" });
  }
  if (!title?.trim() || !file) {
    return res.status(400).json({ message: "Title and file are required" });
  }

  try {
    const fileUrl = `/uploads/materials/${file.filename}`;
    const [result] = await db.query(
      `INSERT INTO material (class_id, title, file_url, type, uploaded_by, topic)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [classId, title.trim(), fileUrl, materialTypeFromFile(file), req.user.id, topic || null]
    );

    const [members] = await db.query(
      `SELECT user_id FROM classroom_members WHERE class_id = ? AND user_id != ?`,
      [classId, req.user.id]
    );
    await notifyUsers(
      members.map((m) => m.user_id),
      `New material: ${title.trim()}`,
      `/classroom/${classId}/classwork`
    );

    res.status(201).json({ message: "Material uploaded", material_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to upload material" });
  }
};

export const getMaterials = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT m.*, u.name AS uploaded_by_name
       FROM material m
       JOIN user u ON m.uploaded_by = u.user_id
       WHERE m.class_id = ?
       ORDER BY m.upload_date DESC`,
      [req.params.class_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch materials" });
  }
};

export const deleteMaterial = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT uploaded_by FROM material WHERE material_id = ?", [
      req.params.material_id,
    ]);
    if (!rows.length) return res.status(404).json({ message: "Material not found" });
    if (rows[0].uploaded_by !== req.user.id && req.user.role !== ADMIN) {
      return res.status(403).json({ message: "Access denied" });
    }
    await db.query("DELETE FROM material WHERE material_id = ?", [req.params.material_id]);
    res.json({ message: "Material deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete material" });
  }
};
