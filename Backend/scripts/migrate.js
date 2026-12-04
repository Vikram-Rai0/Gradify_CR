import db from "../config/db.js";

async function columnExists(table, column) {
  const [rows] = await db.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  return rows.length > 0;
}

async function tableExists(table) {
  const [rows] = await db.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = ?`,
    [table]
  );
  return rows.length > 0;
}

async function addColumn(table, column, ddl) {
  if (await columnExists(table, column)) {
    console.log(`skip ${table}.${column}`);
    return;
  }
  await db.query(`ALTER TABLE \`${table}\` ADD COLUMN ${ddl}`);
  console.log(`added ${table}.${column}`);
}

async function run() {
  try {
    await addColumn(
      "user",
      "status",
      `status ENUM('active','inactive') NOT NULL DEFAULT 'active'`
    );
    await addColumn(
      "classroom",
      "start_date",
      `start_date DATETIME DEFAULT CURRENT_TIMESTAMP`
    );
    await addColumn("classroom", "end_date", `end_date DATETIME DEFAULT NULL`);
    await addColumn(
      "classroom",
      "status",
      `status ENUM('active','archived') NOT NULL DEFAULT 'active'`
    );
    await addColumn(
      "assignment",
      "work_type",
      `work_type ENUM('assignment','quiz','question') NOT NULL DEFAULT 'assignment'`
    );
    await addColumn("assignment", "topic", `topic VARCHAR(100) DEFAULT NULL`);

    if (!(await tableExists("assignment_attachments"))) {
      await db.query(`
        CREATE TABLE assignment_attachments (
          id INT NOT NULL AUTO_INCREMENT,
          assignment_id INT NOT NULL,
          filename VARCHAR(255) NOT NULL,
          filepath TEXT NOT NULL,
          filetype VARCHAR(100) DEFAULT NULL,
          PRIMARY KEY (id),
          KEY assignment_id (assignment_id),
          CONSTRAINT fa_assignment FOREIGN KEY (assignment_id)
            REFERENCES assignment (assign_id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
      `);
      console.log("created assignment_attachments");
    }

    if (!(await tableExists("class_topic"))) {
      await db.query(`
        CREATE TABLE class_topic (
          topic_id INT NOT NULL AUTO_INCREMENT,
          class_id INT NOT NULL,
          title VARCHAR(100) NOT NULL,
          created_by INT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (topic_id),
          UNIQUE KEY uniq_class_topic (class_id, title),
          CONSTRAINT ft_class FOREIGN KEY (class_id) REFERENCES classroom (class_id) ON DELETE CASCADE,
          CONSTRAINT ft_user FOREIGN KEY (created_by) REFERENCES user (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
      `);
      console.log("created class_topic");
    }

    console.log("Migration complete.");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

run();
