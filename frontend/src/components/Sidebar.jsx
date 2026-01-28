import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { getRole } from "../utils/access";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const { isOwner, isAccountant, isViewer } = getRole();

  useEffect(() => {
    if (!token || !userId) {
      navigate("/login");
    }
  }, [token, userId, navigate]);

  const active = (path) =>
    location.pathname.startsWith(path)
      ? "bg-gradient-to-r from-indigo-500/40 to-indigo-500/20 border-indigo-400/40"
      : "hover:bg-white/5 border-transparent";

  return (
    <div className="w-64 min-h-screen bg-[#050816] text-gray-200 flex flex-col border-r border-white/10 shadow-xl">
      {/* Sidebar Header */}
      <div className="px-6 py-8 border-b border-white/10">
        <h2 className="text-2xl font-extrabold text-white tracking-wide">
          BizSpend Pro
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2 px-4 mt-6 text-sm font-medium">

        <Link
          to="/dashboard"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/dashboard"
          )}`}
        >
          Dashboard
        </Link>

        <Link
          to="/invoices"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/invoices"
          )}`}
        >
          Invoices
        </Link>

        <Link
          to="/expenses"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/expenses"
          )}`}
        >
          Expenses
        </Link>

        <Link
          to="/business"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/business"
          )}`}
        >
          Business Contacts
        </Link>

        {(isOwner || isAccountant) && (
          <Link
            to="/reports"
            className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
              "/reports"
            )}`}
          >
            Reports
          </Link>
        )}

        {isOwner && (
          <Link
            to="/company"
            className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
              "/company"
            )}`}
          >
            Company Profile
          </Link>
        )}

        <Link
          to="/advisor"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/advisor"
          )}`}
        >
          BizAdvisor AI
        </Link>

        <Link
          to="/settings"
          className={`px-4 py-3 rounded-xl border transition-all duration-200 ${active(
            "/settings"
          )}`}
        >
          Settings
        </Link>

      </nav>

      {/* Logout Button */}
      <div className="mt-auto px-4 pb-8">
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/login");
          }}
          className="w-full px-4 py-3 rounded-xl bg-red-600/80 hover:bg-red-600 text-white transition-all duration-200 font-semibold"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
