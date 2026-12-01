import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClassWorkNav from "../../components/classwork/CalssWorkNav";
import api from "../../api/client";

const ReusePost = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [sourceClass, setSourceClass] = useState("");
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/api/classroom/getclassroom").then((res) => setClasses(res.data || []));
  }, []);

  useEffect(() => {
    if (!sourceClass) return;
    api
      .get(`/api/classwork/${sourceClass}/getAssignment?limit=50`)
      .then((res) => setPosts(res.data || []))
      .catch(() => setPosts([]));
  }, [sourceClass]);

  const reuse = async (assignId) => {
    setLoading(true);
    setError("");
    try {
      await api.post(`/api/classwork/${classId}/reuseAssignment`, {
        source_assign_id: assignId,
      });
      navigate(`/classroom/${classId}/classwork`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reuse post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClassWorkNav title="Reuse post" />
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow p-6 mt-8 space-y-4">
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={sourceClass}
          onChange={(e) => setSourceClass(e.target.value)}
        >
          <option value="">Select a class</option>
          {classes.map((c) => (
            <option key={c.class_id} value={c.class_id}>
              {c.class_name}
            </option>
          ))}
        </select>
        {posts.length === 0 ? (
          <p className="text-gray-500">No posts in the selected class.</p>
        ) : (
          <ul className="space-y-2">
            {posts.map((p) => (
              <li key={p.assign_id} className="flex justify-between items-center border rounded-lg p-3">
                <div>
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-gray-500">{p.work_type || "assignment"}</p>
                </div>
                <button
                  disabled={loading}
                  onClick={() => reuse(p.assign_id)}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Reuse
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ReusePost;
