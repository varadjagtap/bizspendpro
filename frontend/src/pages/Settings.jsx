import { useEffect, useState } from "react";
import axios from "axios";

export default function Settings() {
  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !userId) window.location.href = "/login";
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8081/api/users/change-password",
        { userId, oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.message === "Incorrect old password") {
        setError("Incorrect old password.");
      } else {
        setMessage("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Something went wrong. Try again.");
    }
  };

  const inputClasses =
    "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-gray-200 placeholder-gray-400 " +
    "focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/40 outline-none transition";

  return (
    <div className="min-h-screen bg-[#050816] text-gray-100 p-6 lg:p-10">
      
      {/* Title */}
      <div className="mb-10">
        <h2 className="text-3xl lg:text-4xl font-extrabold">Settings</h2>
        <p className="text-gray-400 text-sm mt-1">Manage your security & account preferences</p>
      </div>

      {/* Main Card */}
      <div
        className="
          max-w-md p-8 rounded-3xl backdrop-blur-xl 
          bg-[#0b1020]/80 border border-white/10 shadow-xl
        "
      >
        <h3 className="text-xl font-semibold mb-5">Change Password</h3>

        {/* Alerts */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handlePasswordChange} className="space-y-4">

          <input
            type="password"
            placeholder="Old Password"
            className={inputClasses}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="New Password"
            className={inputClasses}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Confirm New Password"
            className={inputClasses}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button
            className="
              w-full bg-indigo-600 hover:bg-indigo-700 
              px-4 py-2.5 rounded-xl text-white font-semibold 
              shadow-lg shadow-indigo-600/30 transition
            "
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
