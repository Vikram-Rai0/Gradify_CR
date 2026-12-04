import db from "../config/db.js";

export const getNotifications = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT notif_id, message, read_status, link, created_at
       FROM notification
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    await db.query(
      `UPDATE notification SET read_status = 1 WHERE notif_id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update notification" });
  }
};

export const markAllRead = async (req, res) => {
  try {
    await db.query(`UPDATE notification SET read_status = 1 WHERE user_id = ?`, [
      req.user.id,
    ]);
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update notifications" });
  }
};
