// src/pages/Teaching.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Spinner, Alert, PageHeader, primaryBtn, focusRing } from "../components/ui";

// Same accent colors as GetClasses, so class cards look the same everywhere
const ACCENTS = ["bg-[#1B3C53]", "bg-[#01a799]", "bg-[#456882]", "bg-[#2563eb]"];

const Teaching = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/classroom/teaching")
      .then((res) => setClasses(res.data))
      .catch((err) => setError(err.response?.data?.error || "Failed to load classes"))
      .finally(() => setLoading(false));
  }, []);

  if (user?.role === "Student") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Teaching is for instructors</h2>
        <p className="mt-2 text-sm text-gray-600">Join a class from Home instead.</p>
      </div>
    );
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Teaching"
        subtitle={`${classes.length} ${classes.length === 1 ? "class" : "classes"}`}
        action={
          <button onClick={() => navigate("/create-class")} className={primaryBtn}>
            Create class
          </button>
        }
      />

      {error && (
        <div className="mb-6">
          <Alert>{error}</Alert>
        </div>
      )}

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
          <p className="text-lg font-medium text-gray-800">You are not teaching any classes yet</p>
          <p className="mt-1 text-sm text-gray-500">Create a class to invite students.</p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls, index) => (
            <li key={cls.class_id}>
              <button
                onClick={() => navigate(`/classroom/${cls.class_id}/stream`)}
                className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${focusRing}`}
              >
                <div className={`h-1.5 w-full ${ACCENTS[index % ACCENTS.length]}`} />

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-semibold leading-snug text-gray-900">{cls.class_name}</h2>
                  <p className="mt-1 text-sm text-gray-600">{cls.subject}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                      Code: <span className="font-mono">{cls.invite_code}</span>
                    </span>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                      {cls.member_count || 0} members
                    </span>
                  </div>

                  <span className="mt-6 text-sm font-medium text-[#1B3C53] group-hover:underline">
                    Open class
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Teaching;