import { useEffect, useState } from "react";
import axios from "axios";
import { getRole } from "../utils/access";
import SelectDropdown from "../components/SelectDropdown";

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);

  const [newInvoice, setNewInvoice] = useState({
    clientId: "",
    amount: "",
    dueDate: "",
    status: "UNPAID",
  });

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const { isOwner, isAccountant, isViewer } = getRole();

  useEffect(() => {
    if (!token || !userId) window.location.href = "/login";
  }, [token, userId]);

  const fetchInvoices = () => {
    axios
      .get(`http://localhost:8081/api/invoices/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setInvoices(res.data))
      .catch((err) => console.error(err));
  };

  const fetchClients = () => {
    axios
      .get(`http://localhost:8081/api/clients/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setClients(res.data));
  };

  const addInvoice = (e) => {
    e.preventDefault();
    if (isViewer) return alert("View-only access");

    axios
      .post(`http://localhost:8081/api/invoices/${userId}`, newInvoice, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setNewInvoice({
          clientId: "",
          amount: "",
          dueDate: "",
          status: "UNPAID",
        });
        fetchInvoices();
      });
  };

  const markPaid = (id, status) => {
    if (isViewer) return alert("View-only access");

    const invoice = invoices.find((i) => i.id === id);
    axios
      .put(
        `http://localhost:8081/api/invoices/${id}`,
        { ...invoice, status: status === "PAID" ? "UNPAID" : "PAID" },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(fetchInvoices);
  };

  const deleteInvoice = (id) => {
    if (!isOwner) return alert("Only Owner can delete!");

    axios
      .delete(`http://localhost:8081/api/invoices/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(fetchInvoices);
  };

  useEffect(() => {
    fetchInvoices();
    fetchClients();
  }, []);

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl lg:text-4xl font-extrabold tracking-wide">
          Invoices
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Manage invoices, track payments, and record billing details.
        </p>
      </div>

      {/* Add Invoice Form */}
      {!isViewer && (
        <form
          onSubmit={addInvoice}
          className="
            rounded-3xl bg-[#0b1020]/60 border border-white/10 shadow-xl 
            p-6 mb-10 backdrop-blur-xl grid grid-cols-1 md:grid-cols-4 gap-4
          "
        >
          {/* Custom Dropdown */}
          <SelectDropdown
            label="Select Client"
            value={newInvoice.clientId}
            onChange={(val) =>
              setNewInvoice({ ...newInvoice, clientId: val })
            }
            options={clients.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.email})`,
            }))}
          />

          <input
            type="number"
            placeholder="Amount"
            className="p-3 rounded-xl bg-white/5 border border-white/10 
                       text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={newInvoice.amount}
            onChange={(e) =>
              setNewInvoice({ ...newInvoice, amount: e.target.value })
            }
            required
          />

          <input
            type="date"
            className="p-3 rounded-xl bg-white/5 border border-white/10 
                       text-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={newInvoice.dueDate}
            onChange={(e) =>
              setNewInvoice({ ...newInvoice, dueDate: e.target.value })
            }
            required
          />

          <button
            className="
              rounded-xl p-3 font-semibold bg-indigo-600 
              hover:bg-indigo-700 transition-all w-full
            "
          >
            Add Invoice
          </button>
        </form>
      )}

      {/* Invoice Table */}
      <div
        className="
        rounded-3xl bg-[#0b1020] border border-white/10 
        shadow-xl p-6 overflow-x-auto
      "
      >
        <table className="w-full text-left text-gray-200">
          <thead>
            <tr className="text-gray-400 text-sm border-b border-white/10">
              <th className="px-2 py-3">Client</th>
              <th className="px-2 py-3">Amount</th>
              <th className="px-2 py-3">Due Date</th>
              <th className="px-2 py-3">Status</th>
              {(isOwner || isAccountant) && (
                <th className="px-2 py-3">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {invoices.map((invoice) => {
              const client = clients.find((c) => c.id === invoice.clientId);

              return (
                <tr
                  key={invoice.id}
                  className="
                    border-b border-white/5 
                    hover:bg-white/5 transition-all
                  "
                >
                  <td className="px-2 py-4">
                    {client ? (
                      <>
                        <p className="font-semibold">{client.name}</p>
                        <p className="text-xs text-gray-400">{client.email}</p>
                      </>
                    ) : (
                      <span className="text-gray-400">Unknown Client</span>
                    )}
                  </td>

                  <td className="px-2 py-4">₹{invoice.amount}</td>
                  <td className="px-2 py-4">{invoice.dueDate}</td>

                  <td className="px-2 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        invoice.status === "PAID"
                          ? "bg-green-500/20 text-green-300"
                          : "bg-yellow-500/20 text-yellow-300"
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </td>

                  {(isOwner || isAccountant) && (
                    <td className="px-2 py-4 flex gap-3 items-center">
                      <button
                        className="
                          text-sm px-3 py-1 rounded-lg bg-green-600/80 
                          hover:bg-green-600 transition
                        "
                        onClick={() => markPaid(invoice.id, invoice.status)}
                      >
                        Toggle Paid
                      </button>

                      {isOwner && (
                        <button
                          className="
                            text-sm px-3 py-1 rounded-lg bg-red-600/80 
                            hover:bg-red-600 transition
                          "
                          onClick={() => deleteInvoice(invoice.id)}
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
