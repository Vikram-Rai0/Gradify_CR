import { useState } from "react";
import { Menu } from "lucide-react";
import DashboardContent from "../components/dashboard/Admin/DashboardContent";
import DSidebar from "../components/DSidebar";
import { useAdminSections } from "../components/dashboard/Admin/AdminSections";

const DLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const sections = useAdminSections();

  const renderContent = () => {
    if (activeSection === "dashboard") return <DashboardContent />;
    return sections[activeSection] || <DashboardContent />;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <DSidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Admin Dashboard</h1>
            <div className="w-6" />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{renderContent()}</main>
      </div>
    </div>
  );
};

export default DLayout;
