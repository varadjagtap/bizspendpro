import { useEffect, useState } from "react";
import axios from "axios";

export default function Reports() {
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const [pnl, setPnl] = useState([]);
  const [cashflow, setCashflow] = useState([]);
  const [tab, setTab] = useState("pnl");

  const loadReports = async () => {
    const headers = { Authorization: `Bearer ${token}` };

    const pnlRes = await axios.get(
      `http://localhost:8081/api/reports/pnl-preview/${userId}`,
      { headers }
    );

    const cashflowRes = await axios.get(
      `http://localhost:8081/api/reports/cashflow-preview/${userId}`,
      { headers }
    );

    setPnl(pnlRes.data);
    setCashflow(cashflowRes.data);
  };

  useEffect(() => {
    if (token && userId) loadReports();
  }, []);

  const download = (type) => {
    window.open(`http://localhost:8081/api/reports/${type}/${userId}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-8">

      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl lg:text-4xl font-extrabold tracking-wide">
          Financial Reports
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Profit & Loss and Cashflow summaries with download options.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setTab("pnl")}
          className={`
            px-6 py-2.5 rounded-xl font-semibold transition-all
            ${tab === "pnl"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
              : "bg-white/10 text-gray-300 hover:bg-white/20"}
          `}
        >
          Profit & Loss
        </button>

        <button
          onClick={() => setTab("cashflow")}
          className={`
            px-6 py-2.5 rounded-xl font-semibold transition-all
            ${tab === "cashflow"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
              : "bg-white/10 text-gray-300 hover:bg-white/20"}
          `}
        >
          Cashflow
        </button>
      </div>

      {/* -------------------- P&L TABLE -------------------- */}
      {tab === "pnl" && (
        <div
          className="
            bg-[#0b1020] rounded-3xl p-6 border border-white/10 shadow-xl 
            backdrop-blur-xl mb-8
          "
        >
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 border-b border-white/10">
                <th className="py-3">Month</th>
                <th className="py-3">Revenue</th>
                <th className="py-3">Expenses</th>
                <th className="py-3">Profit</th>
              </tr>
            </thead>

            <tbody>
              {pnl.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-white/5 hover:bg-white/5 transition"
                >
                  <td className="py-3">{row.month}</td>
                  <td className="py-3 text-green-400">₹{row.revenue.toFixed(2)}</td>
                  <td className="py-3 text-red-400">₹{row.expenses.toFixed(2)}</td>
                  <td
                    className={`py-3 ${
                      row.profit >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    ₹{row.profit.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={() => download("pnl")}
            className="
              mt-6 bg-green-600 px-6 py-3 rounded-xl 
              hover:bg-green-700 transition font-semibold
              shadow-lg shadow-green-600/30
            "
          >
            Download P&L CSV
          </button>
        </div>
      )}

      {/* -------------------- CASHFLOW TABLE -------------------- */}
      {tab === "cashflow" && (
        <div
          className="
            bg-[#0b1020] rounded-3xl p-6 border border-white/10 shadow-xl 
            backdrop-blur-xl mb-8
          "
        >
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 border-b border-white/10">
                <th className="py-3">Month</th>
                <th className="py-3">Inflow</th>
                <th className="py-3">Outflow</th>
                <th className="py-3">Net Flow</th>
                <th className="py-3">Running Balance</th>
              </tr>
            </thead>

            <tbody>
              {cashflow.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-white/5 hover:bg-white/5 transition"
                >
                  <td className="py-3">{row.month}</td>
                  <td className="py-3 text-green-400">₹{row.inflow.toFixed(2)}</td>
                  <td className="py-3 text-red-400">₹{row.outflow.toFixed(2)}</td>
                  <td
                    className={`py-3 ${
                      row.netflow >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    ₹{row.netflow.toFixed(2)}
                  </td>
                  <td
                    className={`py-3 ${
                      row.runningBalance >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    ₹{row.runningBalance.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={() => download("cashflow")}
            className="
              mt-6 bg-green-600 px-6 py-3 rounded-xl 
              hover:bg-green-700 transition font-semibold
              shadow-lg shadow-green-600/30
            "
          >
            Download Cashflow CSV
          </button>
        </div>
      )}
    </div>
  );
}
