import { useState } from "react";
import axios from "axios";

export default function ResetPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      return setMessage("Passwords do not match");
    }

    try {
      await axios.post("http://localhost:8081/api/auth/reset-password", {
        email,
        newPassword,
      });

      setMessage("Password reset successfully!");
    } catch {
      setMessage("Failed to reset password");
    }
  };

  return (
    <div className="
      min-h-screen flex items-center justify-center
      bg-gradient-to-br from-[#050816] via-[#0a0f1f] to-[#10152a]
      px-4
    ">
      <div className="
        relative flex w-full max-w-2xl
        rounded-3xl overflow-hidden
        bg-[#0D1222]/70 backdrop-blur-xl
        border border-[#1E263A]/50
        shadow-[0_0_45px_rgba(0,0,0,0.55)]
      ">
        
        {/* Neon Accent Strip */}
        <div className="
          w-4 md:w-5
          bg-gradient-to-b from-indigo-500 via-indigo-600 to-indigo-700
          shadow-[0_0_25px_rgba(99,102,241,0.85)]
        " />

        <div className="flex-1 p-10 sm:p-14">
          <h2 className="text-3xl font-extrabold text-indigo-400 text-center mb-6">
            Reset Password
          </h2>

          {message && (
            <p className="text-indigo-300 text-center mb-4 font-medium">
              {message}
            </p>
          )}

          <form onSubmit={handleReset} className="space-y-6">
            {/* Email */}
            <div>
              <label className="text-gray-300 text-sm mb-1 block">
                Email
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-[#111829] border border-[#243049]
                  text-gray-200 placeholder-gray-500
                  focus:outline-none
                  focus:ring-2 focus:ring-indigo-600/40
                  transition
                "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* New Password */}
            <div>
              <label className="text-gray-300 text-sm mb-1 block">
                New Password
              </label>
              <input
                type="password"
                placeholder="Enter new password"
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-[#111829] border border-[#243049]
                  text-gray-200 placeholder-gray-500
                  focus:outline-none
                  focus:ring-2 focus:ring-indigo-600/40
                  transition
                "
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-gray-300 text-sm mb-1 block">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="Re-enter new password"
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-[#111829] border border-[#243049]
                  text-gray-200 placeholder-gray-500
                  focus:outline-none
                  focus:ring-2 focus:ring-indigo-600/40
                  transition
                "
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {/* Submit Button */}
            <button
              className="
                w-full py-3 rounded-xl
                bg-indigo-600 hover:bg-indigo-700
                text-white font-semibold
                shadow-lg shadow-indigo-700/20
                transition-all
                hover:scale-[1.02] active:scale-[0.98]
              "
            >
              Reset Password
            </button>
          </form>

          {/* Back to Login */}
          <p
            className="
              text-indigo-400 hover:text-indigo-300
              text-sm text-center mt-6 cursor-pointer transition
            "
            onClick={() => (window.location.href = "/login")}
          >
            Back to Login
          </p>
        </div>
      </div>
    </div>
  );
}
