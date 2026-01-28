import { useEffect, useState } from "react";
import {
  FiTrendingUp,
  FiBarChart2,
  FiCreditCard,
  FiUsers,
  FiShield,
  FiCpu,
} from "react-icons/fi";

import axios from "axios";
import { getRole } from "../utils/access";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [showNet, setShowNet] = useState(false);

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const { isOwner, isAccountant, isViewer } = getRole();

  useEffect(() => {
    if (!token || !userId) return (window.location.href = "/login");

    axios
      .get(`http://localhost:8081/api/dashboard/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error(err);
        alert("Failed to load dashboard");
      });
  }, [token, userId]);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#050816] flex items-center justify-center text-gray-400">
        Loading dashboard...
      </div>
    );
  }

  const COLORS = ["#f97373", "#a855f7", "#fb923c", "#22c55e", "#38bdf8"];

  // ⭐ CUSTOM TOOLTIP FOR PIE CHART (FIXED DARK VISIBILITY)
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      return (
        <div className="px-3 py-2 rounded-xl bg-[#0a0f1c] text-white shadow-xl border border-gray-700">
          <p className="text-sm font-semibold">
            {item.name}: ₹{item.value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2">
        <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
          Dashboard
        </h2>
        <p className="text-sm text-gray-400">
          Overview of your revenue, expenses, and spending trends.
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Revenue */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500/20 via-emerald-500/10 to-emerald-500/0 border border-emerald-500/30 shadow-[0_18px_45px_rgba(16,185,129,0.25)] p-5 flex items-center gap-4 transform transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_25px_55px_rgba(16,185,129,0.35)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40">
            <span className="text-2xl"><FiTrendingUp /></span>
          </div>
          <div>
            <p className="text-sm text-emerald-100/80 font-medium">Revenue</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-300">
              ₹{data.totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Expenses */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500/25 via-rose-500/10 to-rose-500/0 border border-rose-500/30 shadow-[0_18px_45px_rgba(244,63,94,0.25)] p-5 flex items-center gap-4 transform transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_25px_55px_rgba(244,63,94,0.35)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 border border-rose-400/40">
            <span className="text-2xl"><FiCreditCard /></span>
          </div>
          <div>
            <p className="text-sm text-rose-100/80 font-medium">Expenses</p>
            <p className="mt-1 text-2xl font-semibold text-rose-300">
              ₹{data.totalExpenses.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Net Balance */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-lime-400/25 via-lime-400/10 to-lime-400/0 border border-lime-400/30 shadow-[0_18px_45px_rgba(190,242,100,0.25)] p-5 flex items-center gap-4 transform transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_25px_55px_rgba(190,242,100,0.35)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-400/20 border border-lime-300/40">
            <span className="text-2xl"><FiBarChart2 /></span>
          </div>
          <div>
            <p className="text-sm text-lime-100/80 font-medium">Net Balance</p>
            <p
              className={`mt-1 text-2xl font-semibold ${
                data.netBalance >= 0 ? "text-lime-300" : "text-rose-300"
              }`}
            >
              ₹{data.netBalance.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Line Chart Card */}
        <div className="rounded-3xl bg-[#0b1020] border border-[#1f2937] shadow-[0_18px_45px_rgba(0,0,0,0.5)] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Revenue vs Expenses
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Track how income and spending change month to month.
              </p>
            </div>
            <button
              onClick={() => setShowNet(!showNet)}
              className="text-xs px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 transition font-medium"
            >
              {showNet ? "Hide Profit" : "Show Profit"}
            </button>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  contentStyle={{
                    background: "#020617",
                    borderRadius: 12,
                    border: "1px solid #1f2937",
                  }}
                  labelStyle={{ color: "#e5e7eb" }}
                  formatter={(v) => `₹${v.toFixed(2)}`}
                />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="#fb7185"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                {showNet && (
                  <Line
                    type="monotone"
                    dataKey="net"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie / Donut Chart */}
        <div className="rounded-3xl bg-[#0b0715] border border-[#262042] shadow-[0_18px_45px_rgba(0,0,0,0.5)] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Expense Breakdown
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                How your expenses are distributed across categories.
              </p>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categoryBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  labelLine={false}
                  label={(entry) =>
                    `${entry.category} ₹${entry.amount.toFixed(2)}`
                  }
                >
                  {data.categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                      stroke="#020617"
                      strokeWidth={1}
                    />
                  ))}
                </Pie>

                {/* FIXED CUSTOM DARK-UI TOOLTIP */}
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
