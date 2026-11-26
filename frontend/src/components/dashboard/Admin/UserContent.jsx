import { useState, useEffect, useMemo, useRef } from "react";
import api from "../../../api/client";
import DotIcon from "../../resueComponent/DotIcon";

export default function UsersContent() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Student" });
  const [error, setError] = useState("");
  const containerRef = useRef(null);

  const loadUsers = async () => {
    const response = await api.get("/api/user/getallusers");
    setUsers(response.data);
  };

  useEffect(() => {
    loadUsers().catch((err) => setError(err.response?.data?.error || "Failed to load users"));
  }, []);

  const toggleStatus = (clickUser) => {
    api
      .patch(`/api/user/${clickUser.user_id}/toggleStatus`)
      .then((res) => {
        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === res.data.user_id ? { ...u, status: res.data.status } : u
          )
        );
      })
      .catch((err) => console.error(err));
  };

  const createUser = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/api/user", form);
      setForm({ name: "", email: "", password: "", role: "Student" });
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create user");
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.role, u.status].some((v) => (v || "").toLowerCase().includes(q))
    );
  }, [users, searchQuery]);

  return (
    <div className="space-y-6" ref={containerRef}>
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {showForm ? "Close" : "Add New User"}
        </button>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {showForm && (
        <form onSubmit={createUser} className="bg-white p-4 rounded-lg shadow grid md:grid-cols-5 gap-3">
          <input className="border rounded px-3 py-2" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="border rounded px-3 py-2" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="border rounded px-3 py-2" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <select className="border rounded px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option>Student</option>
            <option>Instructor</option>
            <option>Supervisor</option>
            <option>Admin</option>
          </select>
          <button className="bg-[#1B3C53] text-white rounded-lg">Create</button>
        </form>
      )}
      <div className="flex items-center gap-3">
        <input
          placeholder="Search by name, email, role or status..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-1/3 px-3 py-2 border border-gray-200 rounded-lg"
        />
        <button onClick={() => setSearchQuery("")} className="px-3 py-2 bg-gray-100 rounded-lg">
          Clear
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-200 text-sm">
              <th className="text-left py-3 px-4">Name</th>
              <th className="text-left py-3 px-4">Email</th>
              <th className="text-left py-3 px-4">Role</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Active</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => (
                <tr key={u.user_id} className="border-b border-gray-100 text-sm">
                  <td className="py-3 px-4">{u.name}</td>
                  <td className="py-3 px-4">{u.email}</td>
                  <td className="py-3 px-4">{u.role}</td>
                  <td className="py-3 px-4">{u.status === "active" ? "Active" : "Inactive"}</td>
                  <td className="py-3 px-4">
                    <label className="inline-flex items-center cursor-pointer relative">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={u.status === "active"}
                        onChange={() => toggleStatus(u)}
                      />
                      <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-400 relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <DotIcon
                      role={u.role}
                      type="user"
                      endpoint={`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/user/${u.user_id}`}
                      containerRef={containerRef}
                      onEdit={() => {}}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-3 text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
