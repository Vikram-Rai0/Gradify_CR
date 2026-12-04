import db from "../config/db.js";

export async function notifyUsers(userIds, message, link = null) {
  if (!userIds?.length || !message) return;
  const unique = [...new Set(userIds.filter(Boolean))];
  if (!unique.length) return;

  const values = unique.map((id) => [id, message, link]);
  await db.query(
    `INSERT INTO notification (user_id, message, link) VALUES ?`,
    [values]
  );
}
