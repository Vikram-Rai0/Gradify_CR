import { useNavigate, useParams } from "react-router-dom";
import { MdOutlineAssignment, MdClose } from "react-icons/md";

const ClassWorkNav = ({ title }) => {
  const navigate = useNavigate();
  const { classId } = useParams();

  return (
    <nav className="border-b border-blue-300 bg-white shadow-sm flex justify-between items-center px-6 py-3">
      <div className="flex items-center gap-3">
        <MdOutlineAssignment className="text-2xl text-green-600" />
        <h1 className="text-lg font-semibold text-gray-600">{title}</h1>
      </div>
      <button
        type="button"
        onClick={() => navigate(classId ? `/classroom/${classId}/classwork` : -1)}
        className="p-2 hover:bg-red-50 rounded-full transition-colors"
        aria-label="Close"
      >
        <MdClose className="text-xl text-red-500" />
      </button>
    </nav>
  );
};

export default ClassWorkNav;
