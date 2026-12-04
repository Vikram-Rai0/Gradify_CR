import db from "../config/db.js";

export const getCalendar = async (req, res) => {
  try {
    const [events] = await db.query(
      `SELECT e.event_id, e.title, e.description, e.start_time, e.end_time, e.type,
              e.linked_id, e.class_id, c.class_name
       FROM calendarevent e
       LEFT JOIN classroom c ON e.class_id = c.class_id
       WHERE e.created_by = ?
          OR e.class_id IN (
            SELECT class_id FROM classroom WHERE instructor_id = ?
            UNION
            SELECT class_id FROM classroom_members WHERE user_id = ?
          )
       ORDER BY e.start_time ASC`,
      [req.user.id, req.user.id, req.user.id]
    );

    const [assignments] = await db.query(
      `SELECT a.assign_id AS linked_id, a.title, a.description, a.due_date AS start_time,
              a.due_date AS end_time, 'Assignment' AS type, a.class_id, c.class_name
       FROM assignment a
       JOIN classroom c ON a.class_id = c.class_id
       WHERE a.class_id IN (
         SELECT class_id FROM classroom WHERE instructor_id = ?
         UNION
         SELECT class_id FROM classroom_members WHERE user_id = ?
       )
       ORDER BY a.due_date ASC`,
      [req.user.id, req.user.id]
    );

    res.json({ events, assignments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load calendar" });
  }
};

export const createEvent = async (req, res) => {
  const { title, description, start_time, end_time, class_id, type } = req.body;
  if (!title?.trim() || !start_time) {
    return res.status(400).json({ error: "Title and start time are required" });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO calendarevent (title, description, start_time, end_time, type, created_by, class_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description || null,
        start_time,
        end_time || start_time,
        type || "Custom",
        req.user.id,
        class_id || null,
      ]
    );
    res.status(201).json({ event_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create event" });
  }
};
