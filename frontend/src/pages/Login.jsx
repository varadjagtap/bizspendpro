import { useState } from "react";
import axios from "axios";
import { motion, useMotionValue } from "framer-motion";
import { FiEye, FiEyeOff } from "react-icons/fi"; // 👁️ Added

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // 👁️ Added

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8081/api/auth/login", {
        email,
        password,
      });

      const { token, role, userId } = response.data;

      if (!token || !role || !userId) {
        setError("Invalid server response");
        return;
      }

      localStorage.setItem("token", token);

      let cleanRole = role;
      if (cleanRole.includes("OWNER")) cleanRole = "OWNER";
      else if (cleanRole.includes("ACCOUNTANT")) cleanRole = "ACCOUNTANT";
      else if (cleanRole.includes("VIEWER")) cleanRole = "VIEWER";

      localStorage.setItem("role", cleanRole);
      localStorage.setItem("userId", userId);

      window.location.href = "/dashboard";
    } catch {
      setError("Invalid email or password");
    }
  };

  // Magnetic Button Component
  const MagneticButton = ({ children, className, type }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    return (
      <motion.button
        type={type}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const offsetX = e.clientX - (rect.left + rect.width / 2);
          const offsetY = e.clientY - (rect.top + rect.height / 2);
          x.set(offsetX / 18);
          y.set(offsetY / 18);
        }}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        style={{ x, y }}
        whileTap={{ scale: 0.96 }}
        whileHover={{ scale: 1.02 }}
        className={className}
      >
        {children}
      </motion.button>
    );
  };

  return (
    <div
      className="
      min-h-screen flex items-center justify-center 
      bg-gradient-to-br from-[#050816] via-[#0a0f1f] to-[#10152a]
      relative overflow-hidden px-4
    "
    >
      {/* Aurora Background Lights */}
      <div className="absolute inset-0 opacity-60 pointer-events-none">
        <motion.div
          animate={{
            opacity: [0.4, 0.8, 0.5],
            x: ["0%", "5%", "-4%"],
            y: ["0%", "-4%", "6%"],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-[-10%] w-[80%] h-[50%]
          bg-gradient-to-r from-indigo-600/40 via-purple-500/30 to-sky-500/30 
          blur-[120px] rounded-full"
        />

        <motion.div
          animate={{
            opacity: [0.3, 0.7, 0.4],
            x: ["0%", "-5%", "4%"],
            y: ["0%", "6%", "-3%"],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-35%] right-[-10%] w-[70%] h-[50%]
          bg-gradient-to-l from-fuchsia-500/40 via-indigo-500/30 to-sky-400/30 
          blur-[130px] rounded-full"
        />
      </div>

      {/* Floating particles */}
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{
            opacity: [0.2, 0.5, 0.2],
            y: ["0%", "-20%", "0%"],
            x: ["0%", "6%", "-4%"],
          }}
          transition={{
            duration: 6 + i * 0.7,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="absolute rounded-full bg-white/10 blur-xl pointer-events-none"
          style={{
            top: `${20 + i * 10}%`,
            left: `${10 + i * 7}%`,
            height: 12 + i * 2,
            width: 12 + i * 2,
          }}
        />
      ))}

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="
          relative flex w-full max-w-2xl
          rounded-3xl overflow-hidden
          bg-[#0D1222]/70 backdrop-blur-xl
          border border-[#1E263A]/50
          shadow-[0_0_45px_rgba(0,0,0,0.55)]
        "
      >
        {/* Neon Accent Strip */}
        <div
          className="
          w-4 md:w-5
          bg-gradient-to-b from-indigo-500 via-indigo-600 to-indigo-700
          shadow-[0_0_30px_rgba(129,140,248,0.85)]
        "
        />

        <div className="flex-1 p-10 sm:p-14">
          {/* Header */}
          <div className="text-center mb-10">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl font-extrabold text-indigo-400"
            >
              BizSpend Pro
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-gray-400 mt-2 text-sm"
            >
              Continue to Login<br />
              OWNER | ACCOUNTANT | VIEWER
            </motion.p>
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-red-500 text-center mb-4 text-sm font-medium">
              {error}
            </p>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email */}
            <div>
              <label className="text-gray-300 text-sm block mb-1">Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-[#111829] border border-[#243049]
                  text-gray-200 placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-indigo-600/40
                  transition
                "
              />
            </div>

            {/* Password with Eye Toggle */}
            <div className="relative">
              <label className="text-gray-300 text-sm block mb-1">Password</label>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="
                  w-full px-4 py-3 pr-12 rounded-xl
                  bg-[#111829] border border-[#243049]
                  text-gray-200 placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-indigo-600/40
                  transition
                "
              />

              {/* Eye Icon */}
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                whileTap={{ scale: 0.85 }}
                className="absolute right-4 top-[38px] text-gray-400 hover:text-indigo-300 transition"
              >
                {showPassword ? (
                  <FiEyeOff className="text-xl" />
                ) : (
                  <FiEye className="text-xl" />
                )}
              </motion.button>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end -mt-2">
              <button
                type="button"
                onClick={() => (window.location.href = "/reset-password")}
                className="text-indigo-400 hover:text-indigo-300 text-sm"
              >
                Forgot Password?
              </button>
            </div>

            {/* Login Button */}
            <MagneticButton
              type="submit"
              className="
                w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700
                text-white font-semibold tracking-wide
                shadow-lg shadow-indigo-700/20
                transition-all
              "
            >
              Login
            </MagneticButton>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
