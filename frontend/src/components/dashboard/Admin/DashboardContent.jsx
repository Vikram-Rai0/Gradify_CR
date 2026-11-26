import { useState, useEffect } from "react";
import { Users, BookOpen, GraduationCap, Activity } from "lucide-react";
import api from "../../../api/client";

const DashboardContent = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/user/stats")
      .then((res) => setStats(res.data))
      .catch(async () => {
        try {
          const [users, classes, instructors] = await Promise.all([
            api.get("/api/user/totalUserCount"),
            api.get("/api/classroom/countActiveClasses"),
            api.get("/api/user/totalInstructorCount"),
          ]);
          setStats({
            totals: {
              users: users.data[0]?.total_users,
              classes: classes.data?.active_classes,
              instructors: instructors.data[0]?.total_instructor,
            },
            recentUsers: [],
            recentClasses: [],
          });
        } catch (err) {
          setError(err.response?.data?.error || "Failed to load dashboard");
        }
      });
  }, []);

  const totals = stats?.totals || {};

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
      {error && <p className="text-red-600">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} color="blue" label="Total Users" value={totals.users} />
        <StatCard icon={BookOpen} color="green" label="Active Classes" value={totals.classes} />
        <StatCard icon={GraduationCap} color="purple" label="Instructors" value={totals.instructors} />
        <StatCard icon={Activity} color="orange" label="Assignments" value={totals.assignments} />
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {(stats?.recentUsers || []).map((u) => (
            <div key={`u-${u.user_id}`} className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium">{u.name} registered as {u.role}</p>
              <p className="text-xs text-gray-500">{new Date(u.created_at).toLocaleString()}</p>
            </div>
          ))}
          {(stats?.recentClasses || []).map((c) => (
            <div key={`c-${c.class_id}`} className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm font-medium">Class created: {c.class_name}</p>
              <p className="text-xs text-gray-500">{new Date(c.created_at).toLocaleString()}</p>
            </div>
          ))}
          {!stats?.recentUsers?.length && !stats?.recentClasses?.length && (
            <p className="text-gray-500 text-sm">No recent activity yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

function StatCard({ icon: Icon, color, label, value }) {
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg mr-4 ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value ?? "—"}</p>
        </div>
      </div>
    </div>
  );
}

export default DashboardContent;
