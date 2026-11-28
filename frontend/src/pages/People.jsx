// src/pages/People.jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Spinner, Alert, Avatar, cardClass, focusRing } from "../components/ui";

const People = () => {
  const [members, setMembers] = useState([]);
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const { classId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManage = ["Instructor", "Admin", "Supervisor"].includes(user?.role);

  const load = async () => {
    try {
      setError("");
      const response = await api.get(`/api/classroom/${classId}/fetchClassroomMembers`);
      setMembers(response.data.members || []);
      setCreator(response.data.creator || null);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Failed to load people");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [classId]);

  const removeMember = async (member) => {
    if (!window.confirm(`Remove ${member.name} from this class?`)) return;
    try {
      setActionError("");
      await api.delete(`/api/classroom/${classId}/members/${member.user_id}`);
      setMembers((prev) => prev.filter((m) => m.user_id !== member.user_id));
    } catch (err) {
      setActionError(err.response?.data?.error || "Failed to remove member");
    }
  };

  const leaveClass = async () => {
    if (!window.confirm("Leave this class?")) return;
    try {
      setActionError("");
      await api.post(`/api/classroom/${classId}/leave`);
      navigate("/home");
    } catch (err) {
      setActionError(err.response?.data?.error || "Failed to leave class");
    }
  };

  const isInstructor = creator && user?.user_id === creator.user_id;

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-[#1B3C53]">People</h2>
        {user && !isInstructor && (
          <button
            onClick={leaveClass}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 ${focusRing}`}
          >
            Leave class
          </button>
        )}
      </div>

      <div className="mb-6 space-y-3">
        {error && <Alert>{error}</Alert>}
        {actionError && <Alert>{actionError}</Alert>}
      </div>

      {/* Teacher */}
      {creator && (
        <section className="mb-8">
          <h3 className="mb-3 text-lg font-semibold text-gray-900">Teacher</h3>
          <div className={`${cardClass} flex items-center gap-3 p-4`}>
            <Avatar name={creator.name || "T"} className="bg-[#1B3C53]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{creator.name}</p>
              <p className="truncate text-xs text-gray-500">{creator.email}</p>
            </div>
          </div>
        </section>
      )}

      {/* Classmates */}
      <section>
        <h3 className="mb-3 text-lg font-semibold text-gray-900">
          Classmates <span className="text-sm font-normal text-gray-500">({members.length})</span>
        </h3>

        {members.length > 0 ? (
          <ul className={`${cardClass} divide-y divide-gray-100`}>
            {members.map((member) => (
              <li key={member.user_id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={member.name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{member.name}</p>
                    <p className="truncate text-xs text-gray-500">
                      {member.role}
                      {member.email ? ` · ${member.email}` : ""}
                    </p>
                  </div>
                </div>

                {canManage && member.user_id !== user?.user_id && (
                  <button
                    onClick={() => removeMember(member)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 ${focusRing}`}
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-sm text-gray-500">
            No other people in this class yet.
          </div>
        )}
      </section>
    </div>
  );
};

export default People;