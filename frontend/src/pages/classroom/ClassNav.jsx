// src/pages/classroom/ClassNav.jsx
import { useParams, NavLink } from "react-router-dom";

const ClassNav = () => {
  const { classId } = useParams();

  if (!classId) return <div className="p-4">Loading...</div>;

  const navItems = [
    { name: "Stream", path: `/classroom/${classId}/stream` },
    { name: "Classwork", path: `/classroom/${classId}/classwork` },
    { name: "People", path: `/classroom/${classId}/people` },
  ];

  return (
    <nav aria-label="Class sections" className="overflow-x-auto px-4 pb-4 pt-4 sm:px-6">
      <ul className="flex min-w-max gap-2">
        {navItems.map((item) => (
          <li key={item.name}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `block rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01a799] focus-visible:ring-offset-2 ${
                  isActive
                    ? "bg-[#1B3C53] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-[#1B3C53]"
                }`
              }
            >
              {item.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default ClassNav;