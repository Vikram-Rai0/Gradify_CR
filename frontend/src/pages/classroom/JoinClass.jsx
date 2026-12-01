// src/pages/classroom/JoinClass.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { Alert, cardClass, inputClass, primaryBtn, secondaryBtn } from "../../components/ui";

const JoinClass = () => {
  const [inviteCode, setInviteCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await api.post("/api/classroom/joinclass", {
        invite_code: inviteCode.trim(),
      });
      navigate(`/classroom/${res.data.class_id}/stream`);
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to join class.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f8fa] px-4 py-10">
      <form onSubmit={handleJoin} className={`${cardClass} w-full max-w-md p-6 shadow-sm sm:p-8`}>
        <h1 className="text-2xl font-bold tracking-tight text-[#1B3C53]">Join a class</h1>
        <p className="mt-1 text-sm text-gray-500">
          Ask your teacher for the class code, then enter it below.
        </p>

        {message && (
          <div className="mt-5">
            <Alert>{message}</Alert>
          </div>
        )}

        <div className="mt-6">
          <label htmlFor="invite_code" className="mb-1.5 block text-sm font-medium text-gray-700">
            Class code
          </label>
          <input
            id="invite_code"
            type="text"
            placeholder="Enter class code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            className={`${inputClass} font-mono tracking-wider`}
            autoComplete="off"
            required
          />
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => navigate("/home")} className={`${secondaryBtn} flex-1`}>
            Cancel
          </button>
          <button type="submit" disabled={loading} className={`${primaryBtn} flex-1`}>
            {loading ? "Joining..." : "Join class"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JoinClass;