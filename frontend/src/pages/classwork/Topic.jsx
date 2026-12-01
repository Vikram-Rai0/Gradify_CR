import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClassWorkNav from "../../components/classwork/CalssWorkNav";
import api from "../../api/client";

const Topic = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");

  const load = () => {
    api
      .get(`/api/classwork/${classId}/topic`)
      .then((res) => setTopics(res.data || []))
      .catch(() => setTopics([]));
  };

  useEffect(() => {
    load();
  }, [classId]);

  const create = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/api/classwork/${classId}/topic`, { title });
      setTitle("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create topic");
    }
  };

  const remove = async (id) => {
    await api.delete(`/api/classwork/topic/${id}`);
    load();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClassWorkNav title="Topics" />
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 mt-8 space-y-4">
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <form onSubmit={create} className="flex gap-2">
          <input
            className="flex-1 border rounded-lg px-3 py-2"
            placeholder="New topic"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="bg-blue-600 text-white px-4 rounded-lg">Add</button>
        </form>
        <ul className="divide-y">
          {topics.map((t) => (
            <li key={t.topic_id} className="py-2 flex justify-between">
              <span>{t.title}</span>
              <button className="text-red-500 text-sm" onClick={() => remove(t.topic_id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
        <button onClick={() => navigate(`/classroom/${classId}/classwork`)} className="text-blue-600">
          Back to classwork
        </button>
      </div>
    </div>
  );
};

export default Topic;
