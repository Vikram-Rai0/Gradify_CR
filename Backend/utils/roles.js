export const ADMIN = "Admin";
export const INSTRUCTOR = "Instructor";
export const STUDENT = "Student";
export const SUPERVISOR = "Supervisor";

const TEACHER_ALIASES = new Set(["Teacher", "teacher", "instructor"]);

export const ALLOWED_SIGNUP_ROLES = [STUDENT, INSTRUCTOR, SUPERVISOR];

export function normalizeRole(role) {
  if (!role) return STUDENT;
  if (TEACHER_ALIASES.has(role)) return INSTRUCTOR;
  const match = [ADMIN, INSTRUCTOR, STUDENT, SUPERVISOR].find(
    (r) => r.toLowerCase() === String(role).toLowerCase()
  );
  return match || STUDENT;
}

export function isAdmin(user) {
  return user?.role === ADMIN;
}

export function canManageClass(user) {
  return user?.role === ADMIN || user?.role === INSTRUCTOR || user?.role === SUPERVISOR;
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user?.role || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied" });
    }
    next();
  };
}
