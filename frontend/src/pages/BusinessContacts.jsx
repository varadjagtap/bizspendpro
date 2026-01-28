import { useState, useEffect } from "react";
import axios from "axios";
import { getRole } from "../utils/access";

export default function BusinessContacts() {
  const [tab, setTab] = useState("clients");
  const [clients, setClients] = useState([]);
  const [vendors, setVendors] = useState([]);

  const [newClient, setNewClient] = useState({ name: "", email: "", phone: "" });
  const [newVendor, setNewVendor] = useState({ name: "", category: "", contact: "" });

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const { isOwner, isAccountant, isViewer } = getRole();

  // Redirect if not logged in
  useEffect(() => {
    if (!token || !userId) window.location.href = "/login";
  }, []);

  // Fetch clients + vendors
  const fetchData = () => {
    axios
      .get(`http://localhost:8081/api/clients/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setClients(res.data));

    axios
      .get(`http://localhost:8081/api/vendors/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setVendors(res.data));
  };

  useEffect(() => {
    if (token && userId) fetchData();
  }, [token, userId]);

  const isClientValid = newClient.name && newClient.email && newClient.phone;
  const isVendorValid = newVendor.name && newVendor.category && newVendor.contact;

  const inputClasses =
    "w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-gray-200 placeholder-gray-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40 outline-none";

  // Add client
  const addClient = (e) => {
    e.preventDefault();
    if (isViewer) return alert("View-only mode");

    axios
      .post(`http://localhost:8081/api/clients/${userId}`, newClient, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setNewClient({ name: "", email: "", phone: "" });
        fetchData();
      });
  };

  // Add vendor
  const addVendor = (e) => {
    e.preventDefault();
    if (isViewer) return alert("View-only mode");

    axios
      .post(`http://localhost:8081/api/vendors/${userId}`, newVendor, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setNewVendor({ name: "", category: "", contact: "" });
        fetchData();
      });
  };

  // Delete client
  const deleteClient = (id) => {
    if (!isOwner) return alert("Only Owner can delete");
    axios
      .delete(`http://localhost:8081/api/clients/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(fetchData);
  };

  // Delete vendor
  const deleteVendor = (id) => {
    if (!isOwner) return alert("Only Owner can delete");
    axios
      .delete(`http://localhost:8081/api/vendors/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(fetchData);
  };

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-10">
      {/* Title */}
      <div className="mb-10">
        <h2 className="text-3xl lg:text-4xl font-extrabold">Business Contacts</h2>
        <p className="text-gray-400 text-sm mt-1">Manage your clients and vendors</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setTab("clients")}
          className={`
            px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
            ${tab === "clients"
              ? "bg-indigo-600 shadow-lg shadow-indigo-600/30"
              : "bg-white/10 hover:bg-white/20"}
          `}
        >
          Clients
        </button>

        <button
          onClick={() => setTab("vendors")}
          className={`
            px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
            ${tab === "vendors"
              ? "bg-indigo-600 shadow-lg shadow-indigo-600/30"
              : "bg-white/10 hover:bg-white/20"}
          `}
        >
          Vendors
        </button>
      </div>

      {/* ---------------- CLIENTS SECTION ---------------- */}
      {tab === "clients" && (
        <>
          {/* Add Client Form */}
          {!isViewer && (
            <form
              onSubmit={addClient}
              className="bg-[#0b1020] border border-white/10 p-6 rounded-3xl mb-8 grid grid-cols-4 gap-4 backdrop-blur-xl shadow-xl"
            >
              <input
                className={inputClasses}
                placeholder="Client Name"
                value={newClient.name}
                onChange={(e) =>
                  setNewClient({ ...newClient, name: e.target.value })
                }
                required
              />

              <input
                className={inputClasses}
                placeholder="Email"
                value={newClient.email}
                onChange={(e) =>
                  setNewClient({ ...newClient, email: e.target.value })
                }
                required
              />

              <input
                className={inputClasses}
                placeholder="Phone"
                value={newClient.phone}
                onChange={(e) =>
                  setNewClient({ ...newClient, phone: e.target.value })
                }
                required
              />

              <button
                disabled={!isClientValid}
                className={`
                  rounded-xl transition text-sm font-semibold
                  ${isClientValid
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-gray-700 cursor-not-allowed"}
                `}
              >
                Add Client
              </button>
            </form>
          )}

          {/* Clients Table */}
          <div className="bg-[#0b1020] border border-white/10 rounded-3xl shadow-xl overflow-hidden backdrop-blur-xl">
            <table className="w-full">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  {(isOwner || isAccountant) && <th className="p-3">Actions</th>}
                </tr>
              </thead>

              <tbody>
                {clients.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >
                    <td className="p-3">{c.name}</td>
                    <td className="p-3">{c.email}</td>
                    <td className="p-3">{c.phone}</td>

                    {(isOwner || isAccountant) && (
                      <td className="p-3">
                        {isOwner && (
                          <button
                            onClick={() => deleteClient(c.id)}
                            className="bg-red-600 px-3 py-1 rounded-xl hover:bg-red-700 text-sm"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ---------------- VENDORS SECTION ---------------- */}
      {tab === "vendors" && (
        <>
          {!isViewer && (
            <form
              onSubmit={addVendor}
              className="bg-[#0b1020] border border-white/10 p-6 rounded-3xl mb-8 grid grid-cols-4 gap-4 backdrop-blur-xl shadow-xl"
            >
              <input
                className={inputClasses}
                placeholder="Vendor Name"
                value={newVendor.name}
                onChange={(e) =>
                  setNewVendor({ ...newVendor, name: e.target.value })
                }
                required
              />

              <input
                className={inputClasses}
                placeholder="Category"
                value={newVendor.category}
                onChange={(e) =>
                  setNewVendor({ ...newVendor, category: e.target.value })
                }
                required
              />

              <input
                className={inputClasses}
                placeholder="Contact"
                value={newVendor.contact}
                onChange={(e) =>
                  setNewVendor({ ...newVendor, contact: e.target.value })
                }
                required
              />

              <button
                disabled={!isVendorValid}
                className={`
                  rounded-xl transition text-sm font-semibold
                  ${isVendorValid
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-gray-700 cursor-not-allowed"}
                `}
              >
                Add Vendor
              </button>
            </form>
          )}

          {/* Vendors Table */}
          <div className="bg-[#0b1020] border border-white/10 rounded-3xl shadow-xl overflow-hidden backdrop-blur-xl">
            <table className="w-full">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="p-3">Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Contact</th>
                  {(isOwner || isAccountant) && <th className="p-3">Actions</th>}
                </tr>
              </thead>

              <tbody>
                {vendors.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >
                    <td className="p-3">{v.name}</td>
                    <td className="p-3">{v.category}</td>
                    <td className="p-3">{v.contact}</td>

                    {(isOwner || isAccountant) && (
                      <td className="p-3">
                        {isOwner && (
                          <button
                            onClick={() => deleteVendor(v.id)}
                            className="bg-red-600 px-3 py-1 rounded-xl hover:bg-red-700 text-sm"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
