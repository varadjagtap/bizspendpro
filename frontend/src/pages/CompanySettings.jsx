import { useEffect, useState } from "react";
import axios from "axios";
import { getRole } from "../utils/access";

export default function CompanySettings() {
  const [form, setForm] = useState({
    businessName: "",
    gstNumber: "",
    address: "",
    phone: "",
    logoUrl: ""
  });

  const [logoFile, setLogoFile] = useState(null);
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const { isOwner, isAccountant, isViewer } = getRole();

  useEffect(() => {
    if (!token || !userId) {
      window.location.href = "/login";
      return;
    }

    axios
      .get(`http://localhost:8081/api/company/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => setForm(res.data))
      .catch(() => console.log("Failed to load company profile"));
  }, [token, userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isOwner) {
      alert("Only Owner can update company profile");
      return;
    }

    let logoUrl = form.logoUrl;

    if (logoFile) {
      const fd = new FormData();
      fd.append("file", logoFile);

      const uploadRes = await axios.post(
        "http://localhost:8081/api/files/upload",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      logoUrl = uploadRes.data;
    }

    const payload = { ...form, logoUrl };

    axios
      .put(`http://localhost:8081/api/company/${userId}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(() => alert("Company profile updated"))
      .catch(() => alert("Failed to update profile"));
  };

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-10">
      {/* Header */}
      <div className="mb-10">
        <h2 className="text-3xl lg:text-4xl font-extrabold tracking-wide">
          Company Profile
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Manage your business identity & branding details.
        </p>
      </div>

      {!isOwner && (
        <p className="mb-6 text-sm text-yellow-400 bg-yellow-400/10 px-4 py-2 rounded-xl border border-yellow-500/20 max-w-xl">
          You have read-only access. Only the Owner can update company details.
        </p>
      )}

      {/* Main Card */}
      <form
        onSubmit={handleSave}
        className="
          bg-[#0b1020] border border-white/10  
          rounded-3xl p-8 shadow-xl backdrop-blur-xl 
          max-w-2xl space-y-6
        "
      >
        {/* Business Name */}
        <div>
          <label className="text-sm text-gray-300 mb-1 block">Business Name</label>
          <input
            name="businessName"
            value={form.businessName || ""}
            onChange={handleChange}
            disabled={!isOwner}
            required
            className="
              w-full bg-white/5 border border-white/10 
              p-3 rounded-xl text-gray-200 placeholder-gray-400 
              focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40
            "
          />
        </div>

        {/* GST / Tax ID */}
        <div>
          <label className="text-sm text-gray-300 mb-1 block">GST / Tax ID</label>
          <input
            name="gstNumber"
            value={form.gstNumber || ""}
            onChange={handleChange}
            disabled={!isOwner}
            className="
              w-full bg-white/5 border border-white/10 
              p-3 rounded-xl text-gray-200 placeholder-gray-400 
              focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40
            "
          />
        </div>

        {/* Address */}
        <div>
          <label className="text-sm text-gray-300 mb-1 block">Address</label>
          <textarea
            name="address"
            rows={3}
            value={form.address || ""}
            onChange={handleChange}
            disabled={!isOwner}
            className="
              w-full bg-white/5 border border-white/10 
              p-3 rounded-xl text-gray-200 placeholder-gray-400 
              focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40
            "
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-sm text-gray-300 mb-1 block">Phone</label>
          <input
            name="phone"
            value={form.phone || ""}
            onChange={handleChange}
            disabled={!isOwner}
            className="
              w-full bg-white/5 border border-white/10 
              p-3 rounded-xl text-gray-200 placeholder-gray-400 
              focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40
            "
          />
        </div>

        {/* Logo Upload */}
        <div>
          <label className="text-sm text-gray-300 mb-1 block">Logo (optional)</label>

          {form.logoUrl && (
            <div className="mb-3">
              <img
                src={`http://localhost:8081${form.logoUrl}`}
                alt="Company Logo"
                className="h-20 w-auto bg-white/5 border border-white/10 rounded-xl p-3 object-contain"
              />
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            disabled={!isOwner}
            onChange={(e) => setLogoFile(e.target.files[0] || null)}
            className="text-sm text-gray-300"
          />
        </div>

        {/* Save */}
        {isOwner && (
          <button
            className="
              bg-indigo-600 hover:bg-indigo-700 
              transition px-6 py-3 rounded-xl font-semibold
              shadow-lg shadow-indigo-600/30
            "
          >
            Save Changes
          </button>
        )}
      </form>
    </div>
  );
}
