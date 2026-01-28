import { useEffect, useState } from "react";
import axios from "axios";
import { getRole } from "../utils/access";
import SelectDropdown from "../components/SelectDropdown";

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [vendors, setVendors] = useState([]);

  const [newExpense, setNewExpense] = useState({
    vendorId: "",
    amount: "",
    date: "",
    notes: "",
    title: ""
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [currentExpenseId, setCurrentExpenseId] = useState(null);

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const { isOwner, isAccountant, isViewer } = getRole();

  useEffect(() => {
    if (!token || !userId) window.location.href = "/login";
  }, [token, userId]);

  const fetchExpenses = () => {
    axios
      .get(`http://localhost:8081/api/expenses/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => setExpenses(res.data));
  };

  const fetchVendors = () => {
    axios
      .get(`http://localhost:8081/api/vendors/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => setVendors(res.data));
  };

  const addExpense = (e) => {
    e.preventDefault();
    if (isViewer) return alert("View-only access");

    axios
      .post(`http://localhost:8081/api/expenses/${userId}`, newExpense, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(() => {
        setNewExpense({
          vendorId: "",
          amount: "",
          date: "",
          notes: "",
          title: ""
        });
        fetchExpenses();
      });
  };

  const uploadReceipt = async () => {
    if (isViewer) return alert("View-only access");
    if (!selectedFile || !currentExpenseId) return;

    const formData = new FormData();
    formData.append("file", selectedFile);

    const uploadRes = await axios.post(
      "http://localhost:8081/api/files/upload",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    await axios.put(
      `http://localhost:8081/api/expenses/${currentExpenseId}`,
      { ...expenses.find((e) => e.id === currentExpenseId), receiptUrl: uploadRes.data }
    );

    setSelectedFile(null);
    setCurrentExpenseId(null);
    fetchExpenses();
  };

  const deleteExpense = (id) => {
    if (!isOwner) return alert("Only Owner can delete!");

    axios
      .delete(`http://localhost:8081/api/expenses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(fetchExpenses);
  };

  useEffect(() => {
    if (token && userId) {
      fetchExpenses();
      fetchVendors();
    }
  }, [token, userId]);

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-8">

      {/* Page Heading */}
      <div className="mb-8">
        <h2 className="text-3xl lg:text-4xl font-extrabold tracking-wide">Expenses</h2>
        <p className="text-gray-400 text-sm mt-1">
          Track business spending, upload receipts, and manage expenses.
        </p>
      </div>

      {/* Add Expense Form */}
      {!isViewer && (
        <form
          onSubmit={addExpense}
          className="
            rounded-3xl bg-[#0b1020]/60 border border-white/10 shadow-xl backdrop-blur-xl
            p-6 mb-10 grid grid-cols-1 md:grid-cols-6 gap-4
          "
        >
          <input
            className="
              p-3 rounded-xl bg-white/5 border border-white/10 
              text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none
            "
            placeholder="Expense Title"
            value={newExpense.title}
            onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
            required
          />

          {/* Vendor Select (Custom Dropdown) */}
          <SelectDropdown
            label="Select Vendor"
            value={newExpense.vendorId}
            onChange={(val) => setNewExpense({ ...newExpense, vendorId: val })}
            options={vendors.map((v) => ({
              value: v.id,
              label: v.name
            }))}
          />

          <input
            type="number"
            placeholder="Amount"
            className="
              p-3 rounded-xl bg-white/5 border border-white/10
              text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none
            "
            value={newExpense.amount}
            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
            required
          />

          <input
            type="date"
            className="
              p-3 rounded-xl bg-white/5 border border-white/10
              text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none
            "
            value={newExpense.date}
            onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
            required
          />

          <input
            placeholder="Notes"
            className="
              p-3 rounded-xl bg-white/5 border border-white/10 col-span-1 md:col-span-2
              text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none
            "
            value={newExpense.notes}
            onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
          />

          <button
            className="
              col-span-1 md:col-span-6 p-3 rounded-xl bg-indigo-600
              hover:bg-indigo-700 transition font-semibold
            "
          >
            Add Expense
          </button>
        </form>
      )}

      {/* EXPENSE TABLE */}
      <div
        className="
          rounded-3xl bg-[#0b1020] border border-white/10 shadow-xl
          p-6 overflow-x-auto
        "
      >
        <table className="w-full text-gray-200 text-left">
          <thead>
            <tr className="text-gray-400 text-sm border-b border-white/10">
              <th className="px-2 py-3">Vendor</th>
              <th className="px-2 py-3">Title</th>
              <th className="px-2 py-3">Amount</th>
              <th className="px-2 py-3">Date</th>
              <th className="px-2 py-3">Notes</th>
              <th className="px-2 py-3">Receipt</th>
              {(isOwner || isAccountant) && <th className="px-2 py-3">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {expenses.map((exp) => {
              const vendor = vendors.find((v) => v.id === exp.vendorId);

              return (
                <tr
                  key={exp.id}
                  className="
                    border-b border-white/5 hover:bg-white/5 transition-all
                  "
                >
                  <td className="px-2 py-4">
                    {vendor ? vendor.name : <span className="text-gray-400">Unknown</span>}
                  </td>

                  <td className="px-2 py-4">{exp.title}</td>
                  <td className="px-2 py-4">₹{exp.amount}</td>
                  <td className="px-2 py-4">{exp.date}</td>

                  <td className="px-2 py-4 max-w-[200px] truncate text-gray-300">
                    {exp.notes}
                  </td>

                  <td className="px-2 py-4">
                    {exp.receiptUrl ? (
                      <button
                        onClick={() =>
                          window.open(`http://localhost:8081${exp.receiptUrl}`, "_blank")
                        }
                        className="text-green-400 underline hover:text-green-300"
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-yellow-400">No Receipt</span>
                    )}
                  </td>

                  {(isOwner || isAccountant) && (
                    <td className="px-2 py-4 flex flex-col gap-2">

                      {/* Upload File */}
                      <input
                        type="file"
                        disabled={isViewer}
                        className="text-xs text-gray-300"
                        onChange={(e) => {
                          setSelectedFile(e.target.files[0]);
                          setCurrentExpenseId(exp.id);
                        }}
                      />

                      <button
                        className="
                          bg-purple-600 rounded-lg px-3 py-1 text-sm
                          hover:bg-purple-700 transition
                        "
                        onClick={uploadReceipt}
                      >
                        Upload
                      </button>

                      {isOwner && (
                        <button
                          className="
                            bg-red-600 rounded-lg px-3 py-1 text-sm
                            hover:bg-red-700 transition
                          "
                          onClick={() => deleteExpense(exp.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
