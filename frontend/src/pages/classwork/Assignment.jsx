import { useRef, useState, useEffect } from "react";
import api from "../../api/client";
import {
  FaBold,
  FaItalic,
  FaUnderline,
  FaRemoveFormat,
  FaYoutube,
  FaLink,
  FaUpload,
  FaBullhorn,
} from "react-icons/fa";
import { MdFormatListBulleted } from "react-icons/md";
import ClassWorkNav from "../../components/classwork/CalssWorkNav";
import { useNavigate, useParams } from "react-router-dom";

const Assignment = ({ workType = "assignment", titleLabel = "Assignment" }) => {
  const editorRef = useRef(null);
  const { classId: routeClassId } = useParams();

  const [attachments, setAttachments] = useState([]);
  const [title, setTitle] = useState("");
  const [classId, setClassId] = useState(routeClassId || "");
  const [dueDate, setDueDate] = useState("");
  const [points, setPoints] = useState(100);
  const [allowLate, setAllowLate] = useState(false);
  const [classList, setClassList] = useState([]);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/classroom/getclassroom")
      .then((res) => setClassList(res.data))
      .catch((err) => console.error("Failed to fetch class list", err));
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFiles((prev) => [...prev, file]);
      const fileURL = URL.createObjectURL(file);
      setAttachments((prev) => [
        ...prev,
        { type: "file", name: file.name, url: fileURL },
      ]);
    }
  };

  const handleLinkInput = (type) => {
    const url = prompt(`Paste ${type} link here:`);
    if (url) {
      setAttachments((prev) => [...prev, { type, url }]);
    }
  };

  const extractYouTubeID = (url) => {
    const regex =
      /(?:youtube\.com\/(?:[^/\n\s]+\/\S*?v=|(?:v|embed)\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const formatText = (command) => {
    document.execCommand(command, false, null);
    editorRef.current?.focus();
  };
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError("");
    if (!title.trim() || !classId) {
      setError("Please enter a title and select a class.");
      return;
    }
    if (!dueDate) {
      setError("Please choose a due date.");
      return;
    }

    const linkHtml = attachments
      .filter((item) => item.type !== "file" && item.url)
      .map((item) => {
        const safeUrl = String(item.url).replace(/"/g, "%22");
        return `<p><a href="${safeUrl}" target="_blank" rel="noreferrer">${item.type}: ${safeUrl}</a></p>`;
      })
      .join("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", `${editorRef.current?.innerHTML || ""}${linkHtml}`);
    formData.append("due_date", dueDate);
    formData.append("points", Number(points));

    formData.append("allow_late", allowLate);
    formData.append("work_type", workType);

    files.forEach((file) => {
      formData.append("attachments", file);
    });
    try {
      await api.post(`/api/classwork/${classId}/postAssignment`, formData);

      setTitle("");
      setDueDate("");
      setPoints(100);
      setAllowLate(false);
      setAttachments([]);
      setFiles([]);
      if (editorRef.current) editorRef.current.innerHTML = "";

      navigate(`/classroom/${classId}/classwork`);
    } catch (error) {
      console.error(error);
      setError(error.response?.data?.message || "Failed to create assignment.");
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <ClassWorkNav title={titleLabel} />

      <div className="flex flex-col lg:flex-row gap-6 px-6 py-8">
        {/* Assignment form */}
        <div className="bg-white rounded-lg shadow-md p-6 flex-1">
          {/* Title input */}
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <input
            type="text"
            placeholder={`${titleLabel} Title*`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border-b border-gray-300 focus:border-blue-500 outline-none text-lg font-medium py-2 mb-4"
          />

          <div className="flex flex-col md:flex-row gap-4">
            {/* Attachment panel */}
            <div className="w-full md:w-48 border border-gray-200 rounded-lg p-3 bg-gray-50">
              <h2 className="text-center font-semibold text-gray-700">Attach</h2>
              <div className="flex flex-col items-center text-gray-600 mt-4 gap-5">
                <button
                  className="hover:text-blue-600"
                  onClick={() => handleLinkInput("drive")}
                >
                  <FaBullhorn />
                </button>
                <button
                  className="hover:text-red-600"
                  onClick={() => handleLinkInput("youtube")}
                >
                  <FaYoutube />
                </button>
                <label className="cursor-pointer hover:text-green-600">
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <FaUpload />
                </label>
                <button
                  className="hover:text-purple-600"
                  onClick={() => handleLinkInput("link")}
                >
                  <FaLink />
                </button>
              </div>
            </div>

            {/* Editor */}
            <div className="flex-1">
              <div className="border border-gray-200 rounded-lg bg-white flex flex-col overflow-hidden">
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning={true}
                  className="flex-1 p-3 min-h-[200px] focus:outline-none"
                  placeholder="Write your assignment here..."
                ></div>

                {/* Toolbar */}
                <div className="flex gap-3 border-t border-gray-200 p-2 bg-gray-50">
                  <button
                    className="p-1 hover:bg-gray-200 rounded"
                    onClick={() => formatText("bold")}
                  >
                    <FaBold />
                  </button>
                  <button
                    className="p-1 hover:bg-gray-200 rounded"
                    onClick={() => formatText("italic")}
                  >
                    <FaItalic />
                  </button>
                  <button
                    className="p-1 hover:bg-gray-200 rounded"
                    onClick={() => formatText("underline")}
                  >
                    <FaUnderline />
                  </button>
                  <button
                    className="p-1 hover:bg-gray-200 rounded"
                    onClick={() => formatText("insertUnorderedList")}
                  >
                    <MdFormatListBulleted />
                  </button>
                  <button
                    className="p-1 hover:bg-gray-200 rounded"
                    onClick={() => formatText("removeFormat")}
                  >
                    <FaRemoveFormat />
                  </button>
                </div>
              </div>

              {/* Attachment previews */}
              {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {attachments.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 border border-gray-200 rounded-lg p-2 bg-gray-50"
                    >
                      {item.type === "file" && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          📎 {item.name}
                        </a>
                      )}
                      {item.type === "youtube" && (
                        <iframe
                          width="300"
                          height="65"
                          src={`https://www.youtube.com/embed/${extractYouTubeID(
                            item.url
                          )}`}
                          title="YouTube video"
                          className="rounded"
                          allowFullScreen
                        ></iframe>
                      )}
                      {(item.type === "drive" || item.type === "link") && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 underline"
                        >
                          🔗 {item.url}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Post button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSubmit}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Post {titleLabel}
            </button>
          </div>
        </div>

        {/* Assignment settings */}
        <div className="bg-white rounded-lg shadow-md p-6 w-full lg:w-96 fit">
          <div className="flex flex-col gap-5">
            <div>
              <label className="font-semibold text-gray-600">For</label>
              <select
                className="w-full bg-gray-50 h-12 rounded-md border border-gray-200 px-2 mt-1"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              >
                <option value="">-- Select a class --</option>
                {classList.map((cls) => (
                  <option key={cls.class_id} value={cls.class_id}>
                    {cls.class_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-gray-600">Points</label>
              <input
                type="number"
                className="w-full bg-gray-50 h-12 rounded-md border border-gray-200 px-2 mt-1"
                value={points || ""}
                onChange={(e) => setPoints(Number(e.target.value))}
              />



            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allowLate}
                onChange={(e) => setAllowLate(e.target.checked)}
              />
              <label className="font-semibold text-gray-600">
                Allow Late Submission
              </label>
            </div>

            <div>
              <label className="font-semibold text-gray-600">Due Date</label>
              <input
                type="datetime-local"
                className="w-full bg-gray-50 h-12 rounded-md border border-gray-200 px-2 mt-1"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assignment;
