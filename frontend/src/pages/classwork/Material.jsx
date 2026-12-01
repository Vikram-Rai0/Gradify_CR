import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClassWorkNav from "../../components/classwork/CalssWorkNav";
import api from "../../api/client";

const Material = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !file) {
      setError("Title and file are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("topic", topic);
      form.append("file", file);
      await api.post(`/api/classwork/${classId}/material`, form);
      navigate(`/classroom/${classId}/classwork`);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClassWorkNav title="Material" />
      <form onSubmit={submit} className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 mt-8 space-y-4">
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input
          className="w-full border-b py-2 outline-none"
          placeholder="Material title*"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="w-full border-b py-2 outline-none"
          placeholder="Topic (optional)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
            {loading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Material;
