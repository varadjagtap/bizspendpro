import Sidebar from "./Sidebar";

export default function MainLayout({ children }) {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-gray-800 text-white p-6 min-h-screen">
        {children}
      </div>
    </div>
  );
}
