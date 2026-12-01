// src/pages/classwork/Classwork.jsx
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  ClipboardList,
  ListChecks,
  MessageSquare,
  FileText,
  Repeat,
  FolderOpen,
  Download,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import GetAssignment from "../../components/assignment/GetAssignment";
import api, { API_BASE } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { cardClass, primaryBtn, secondaryBtn, focusRing } from "../../components/ui";

// Menu data outside the component. Icons are components, not emoji, so they match the theme.
const MENU_ITEMS = [
  { label: "Assignment", icon: ClipboardList, path: "assignment" },
  { label: "Quiz assignment", icon: ListChecks, path: "quiz" },
  { label: "Question", icon: MessageSquare, path: "question" },
  { label: "Material", icon: FileText, path: "material" },
  { label: "Reuse post", icon: Repeat, path: "reuse_post" },
  { label: "Topic", icon: FolderOpen, path: "topic" },
];

export default function Classwork() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { classId } = useParams();
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const canCreate = ["Instructor", "Admin", "Supervisor"].includes(user?.role);

  useEffect(() => {
    api
      .get(`/api/classwork/${classId}/material`)
      .then((res) => setMaterials(res.data || []))
      .catch(() => setMaterials([]));
  }, [classId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between" ref={containerRef}>
        <h2 className="text-2xl font-bold tracking-tight text-[#1B3C53]">Classwork</h2>

        {canCreate && (
          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              aria-haspopup="true"
              aria-expanded={open}
              className={`flex items-center gap-2 ${primaryBtn}`}
            >
              <Plus size={16} />
              Create
            </button>

            {open && (
              <div className="absolute right-0 z-10 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        setOpen(false);
                        navigate(`/classroom/${classId}/classwork/${item.path}`);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 ${focusRing}`}
                    >
                      <Icon size={16} className="text-[#456882]" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Assignments (the list itself is rendered by GetAssignment) */}
      <section className="mb-10">
        <h3 className="mb-3 text-lg font-semibold text-gray-900">Assignments</h3>
        <GetAssignment classId={classId} />
      </section>

      {/* Materials */}
      <section>
        <h3 className="mb-3 text-lg font-semibold text-gray-900">Materials</h3>
        {materials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-sm text-gray-500">
            No materials yet.
          </div>
        ) : (
          <ul className="space-y-3">
            {materials.map((m) => (
              <li key={m.material_id} className={`${cardClass} flex items-center justify-between gap-4 p-4`}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B3C53]/10 text-[#1B3C53]">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{m.title}</p>
                    <p className="truncate text-xs text-gray-500">
                      {m.type}
                      {m.topic ? ` · ${m.topic}` : ""}
                    </p>
                  </div>
                </div>
                <a
                  className={`flex shrink-0 items-center gap-1.5 ${secondaryBtn}`}
                  href={`${API_BASE}${m.file_url}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Download size={14} />
                  Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}