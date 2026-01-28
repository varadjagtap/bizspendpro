import { useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  FiTrendingUp,
  FiBarChart2,
  FiCreditCard,
  FiUsers,
  FiShield,
  FiCpu,
} from "react-icons/fi";

/* -----------------------------
   Floating Particle Component
   (Simple, lightweight, premium)
-------------------------------*/
function FloatingParticles() {
  const [particles] = useState(
    Array.from({ length: 10 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 8 + Math.random() * 12,
      opacity: 0.1 + Math.random() * 0.25,
      duration: 6 + Math.random() * 6,
    }))
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: p.opacity,
            scale: 1,
            x: ["0%", "18%", "-12%", "6%"],
            y: ["0%", "-10%", "16%", "-6%"],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="rounded-full bg-white/20 blur-xl absolute"
          style={{
            top: `${p.y}%`,
            left: `${p.x}%`,
            height: p.size,
            width: p.size,
          }}
        />
      ))}
    </div>
  );
}

/* -----------------------------
   Magnetic Button Component
-------------------------------*/
function MagneticButton({ children, onClick, className = "" }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dampen = 26;

  function handleMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);

    x.set(offsetX / dampen);
    y.set(offsetY / dampen);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.02 }}
      className={`${className} transition-all duration-200`}
    >
      {children}
    </motion.button>
  );
}

/* -----------------------------
   Aurora Background Layer
-------------------------------*/
function AuroraBG() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.6]">
        <motion.div
          animate={{
            opacity: [0.5, 0.9, 0.6],
            x: ["0%", "6%", "-4%"],
            y: ["0%", "-5%", "5%"],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-[-5%] w-[90%] h-[60%] bg-gradient-to-r 
            from-indigo-700/45 via-purple-600/40 to-sky-500/40 blur-[120px] 
            rounded-[120px]"
        />
        <motion.div
          animate={{
            opacity: [0.25, 0.6, 0.3],
            x: ["0%", "-4%", "5%"],
            y: ["0%", "6%", "-3%"],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-35%] right-[-10%] w-[70%] h-[50%] bg-gradient-to-l 
            from-fuchsia-500/40 via-indigo-500/35 to-sky-400/30 blur-[130px]
            rounded-[120px]"
        />
      </div>
    </div>
  );
}

/* ============================================================
   MAIN LANDING PAGE
   (Cinematic Reveal Edition)
============================================================ */
export default function Landing() {
  // Cinematic scroll progress (bottom bar)
  const { scrollYProgress } = useScroll();
  const scrollWidth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    mass: 0.3,
  });

  // Parallax hero mockup movement
  const heroX = useMotionValue(0);
  const heroY = useMotionValue(0);

  function handleHeroMove(e) {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX - innerWidth / 2) / 55;
    const y = (e.clientY - innerHeight / 2) / 55;
    heroX.set(x);
    heroY.set(y);
  }

  // Variants for GSAP-like stagger
  const heroParent = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const heroChild = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  const sectionParent = {
    hidden: { opacity: 0, y: 30 },
    visible: (custom = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
        delay: custom,
        staggerChildren: 0.08,
      },
    }),
  };

  const sectionChild = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  };

  return (
    <div
      className="min-h-screen bg-[#050816] text-gray-100 relative"
      onMouseMove={handleHeroMove}
    >
      <AuroraBG />
      <FloatingParticles />

      {/* Scroll progress bar (cinematic) */}
      <motion.div
        style={{ scaleX: scrollWidth }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 h-1 w-[160px] origin-left 
          rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-purple-400 
          shadow-[0_0_18px_rgba(129,140,248,0.9)] z-40 pointer-events-none"
      />

      {/* NAVBAR */}
      <header className="border-b border-white/5 sticky top-0 z-30 bg-[#050816]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2">
            <motion.div
              whileHover={{ scale: 1.06, rotate: -3 }}
              transition={{ type: "spring", stiffness: 260, damping: 15 }}
              className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 
                flex items-center justify-center shadow-lg shadow-indigo-500/40"
            >
              <span className="text-xs font-bold"><FiCpu /></span>
            </motion.div>
            <div>
              <p className="text-sm font-semibold tracking-wide">
                BizSpend Pro
              </p>
              <p className="text-[11px] text-gray-400">
                Smart Finance for Modern Businesses
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MagneticButton
              onClick={() => (window.location.href = "/login")}
              className="text-xs sm:text-sm px-4 py-2 rounded-xl border border-white/10 
                hover:border-indigo-500/60 hover:bg-white/5"
            >
              Login
            </MagneticButton>

            <MagneticButton
              onClick={() => (window.location.href = "/login")}
              className="hidden sm:inline-flex text-xs sm:text-sm px-4 py-2 rounded-xl 
                bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/40 
                font-semibold"
            >
              Get Started
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-4 lg:px-6 pt-10 pb-20 space-y-20">
        {/* HERO SECTION */}
        <motion.section
          variants={heroParent}
          initial="hidden"
          animate="visible"
          className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center"
        >
          {/* LEFT HERO TEXT */}
          <motion.div variants={heroChild} className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-200 shadow shadow-indigo-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Built for SMEs, SMBs & modern finance teams
            </div>

            <motion.h1
              variants={heroChild}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white"
            >
              Control your{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-purple-400 bg-clip-text text-transparent">
                business finances
              </span>{" "}
              in one beautiful dashboard.
            </motion.h1>

            <motion.p
              variants={heroChild}
              className="text-sm sm:text-base text-gray-400 max-w-xl"
            >
              BizSpend Pro centralizes invoices, expenses, clients, vendors &
              cashflow   with smart visualizations and BizAdvisor AI to help you
              decide faster.
            </motion.p>

            <motion.div
              variants={heroChild}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <MagneticButton
                onClick={() => (window.location.href = "/login")}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold 
                  shadow-lg shadow-indigo-600/40"
              >
                Go to App
              </MagneticButton>

              <MagneticButton
                onClick={() => {
                  const el = document.getElementById("features");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-5 py-2.5 rounded-xl border border-white/10 text-xs sm:text-sm 
                  text-gray-200 hover:bg-white/5"
              >
                Explore Features
              </MagneticButton>
            </motion.div>

            <motion.div
              variants={heroChild}
              className="flex flex-wrap gap-4 pt-4 text-xs text-gray-400"
            >
              <span>• Role-based access (Owner / Accountant / Viewer)</span>
              <span>• AI-powered BizAdvisor insights</span>
              <span>• Same design system on Web & Mobile</span>
            </motion.div>
          </motion.div>

          {/* RIGHT HERO MOCKUP */}
          <motion.div
            variants={heroChild}
            style={{ x: heroX, y: heroY }}
            transition={{ type: "spring", stiffness: 40, damping: 20 }}
            className="relative"
          >
            {/* Cinematic glow */}
            <div className="absolute -inset-6 rounded-[32px] bg-gradient-to-br from-indigo-500/25 via-sky-500/25 to-purple-500/25 blur-3xl" />

            <div className="relative rounded-3xl bg-[#0b1020] border border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.9)] p-5 space-y-4 overflow-hidden">
              {/* top bar */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[11px] text-gray-500">
                  BizSpend Dashboard • Live
                </span>
              </div>

              {/* KPI row */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <MiniKPI
                  label="Revenue"
                  value="₹1,24,500"
                  color="emerald"
                  icon={<FiTrendingUp />}
                  subtitle="+18.2% this month"
                />
                <MiniKPI
                  label="Expenses"
                  value="₹78,900"
                  color="rose"
                  icon={<FiCreditCard />}
                  subtitle="+6.4% this month"
                />
                <MiniKPI
                  label="Net Balance"
                  value="₹45,600"
                  color="lime"
                  icon={<FiBarChart2 />}
                  subtitle="Healthy runway"
                />
              </div>

              {/* chart area */}
              <div className="mt-3 h-32 rounded-2xl bg-gradient-to-tr from-[#020617] via-[#020617] to-indigo-900/40 border border-white/5 overflow-hidden relative">
                <div className="absolute inset-x-4 top-3 flex justify-between text-[10px] text-gray-500">
                  <span>Jan</span>
                  <span>Mar</span>
                  <span>May</span>
                  <span>Jul</span>
                  <span>Sep</span>
                </div>
                <svg
                  viewBox="0 0 200 80"
                  className="absolute inset-0 text-indigo-400/80"
                  preserveAspectRatio="none"
                >
                  <motion.polyline
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, ease: "easeInOut" }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    points="0,60 30,50 60,55 90,35 120,40 150,25 180,28 200,20"
                  />
                </svg>
                <div className="absolute inset-x-0 bottom-6 flex justify-center">
                  <span className="px-3 py-1 rounded-full bg-black/65 text-[10px] text-gray-200 border border-white/10">
                    Real-time Revenue vs Expenses
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* FEATURES SECTION */}
        <motion.section
          id="features"
          variants={sectionParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          custom={0.1}
          className="space-y-6"
        >
          <motion.h2 variants={sectionChild} className="text-xl sm:text-2xl font-semibold">
            What you get with{" "}
            <span className="text-indigo-400">BizSpend Pro</span>
          </motion.h2>

          <motion.p
            variants={sectionChild}
            className="text-sm text-gray-400 max-w-2xl"
          >
            Designed for teams that care about clarity, control and speed. BizSpend
            Pro gives you a single source of truth for day-to-day financial
            operations.
          </motion.p>

          <motion.div
            variants={sectionChild}
            className="grid md:grid-cols-3 gap-5 mt-4"
          >
            <FeatureCard
              icon={<FiBarChart2 />}
              color="indigo"
              title="Smart Financial Dashboard"
              desc="Track revenue, expenses & trends in one intuitive overview."
            />
            <FeatureCard
              icon={<FiCreditCard />}
              color="emerald"
              title="Invoices & Expenses"
              desc="Create invoices, upload receipts & keep spending organized."
            />
            <FeatureCard
              icon={<FiCpu />}
              color="purple"
              title="BizAdvisor AI"
              desc="Ask questions & get instant financial insights."
            />
            <FeatureCard
              icon={<FiUsers />}
              color="sky"
              title="Clients & Vendors"
              desc="Manage contacts linked directly with financial records."
            />
            <FeatureCard
              icon={<FiShield />}
              color="rose"
              title="Role-Based Access"
              desc="Owner, Accountant & Viewer permissions for secure workflows."
            />
            <FeatureCard
              icon={<FiTrendingUp />}
              color="lime"
              title="Cashflow & Reports"
              desc="Download P&L & Cashflow reports instantly."
            />
          </motion.div>
        </motion.section>

        {/* WHO / AUDIENCE SECTION */}
        <motion.section
          variants={sectionParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          custom={0.15}
          className="space-y-6"
        >
          <motion.h2 variants={sectionChild} className="text-xl sm:text-2xl font-semibold">
            Who is BizSpend Pro for?
          </motion.h2>

          <motion.div
            variants={sectionChild}
            className="grid md:grid-cols-3 gap-5"
          >
            <AudienceCard
              title="Small & Medium Businesses"
              desc="Service providers, agencies, and product companies that need clear visibility into money."
              tag="SMEs / SMBs"
            />
            <AudienceCard
              title="Accountants & Finance Teams"
              desc="Teams centralizing client finances, managing invoices, expenses and monthly reports."
              tag="Teams"
            />
            <AudienceCard
              title="Startups & Solo Founders"
              desc="Early-stage founders who outgrew spreadsheets and want a serious financial cockpit."
              tag="Startups"
            />
          </motion.div>
        </motion.section>

        {/* CTA SECTION */}
        <motion.section
          variants={sectionParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          custom={0.2}
          className="mt-4"
        >
          <CTA />
        </motion.section>
      </main>
    </div>
  );
}

/* ------------------------------
   MINI KPI BLOCK
-------------------------------*/
function MiniKPI({ label, value, color, icon, subtitle }) {
  const colors = {
    emerald: "from-emerald-500/10 border-emerald-400/30 text-emerald-200",
    rose: "from-rose-500/10 border-rose-400/30 text-rose-200",
    lime: "from-lime-500/10 border-lime-400/30 text-lime-200",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className={`rounded-2xl bg-gradient-to-br ${colors[color]} px-3 py-3 space-y-1 border shadow-[0_18px_40px_rgba(0,0,0,0.7)]`}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-100/80">{label}</span>
        <span className="text-base">{icon}</span>
      </div>
      <p className="text-sm font-semibold">{value}</p>
      <span className="text-[10px] opacity-80">{subtitle}</span>
    </motion.div>
  );
}

/* ------------------------------
   FEATURE CARD
-------------------------------*/
function FeatureCard({ icon, title, desc, color }) {
  const colorMap = {
    indigo: "text-indigo-300 border-indigo-400/30",
    emerald: "text-emerald-300 border-emerald-400/30",
    purple: "text-purple-300 border-purple-400/30",
    sky: "text-sky-300 border-sky-400/30",
    rose: "text-rose-300 border-rose-400/30",
    lime: "text-lime-300 border-lime-400/30",
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 220, damping: 16 }}
      className="rounded-2xl bg-[#0b1020] p-5 border border-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.7)] hover:shadow-[0_26px_70px_rgba(30,64,175,0.7)] cursor-default"
    >
      <div
        className={`h-10 w-10 rounded-xl bg-white/5 border ${colorMap[color]} flex items-center justify-center text-lg mb-3`}
      >
        {icon}
      </div>
      <p className="font-semibold text-sm mb-1">{title}</p>
      <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ------------------------------
   AUDIENCE CARD
-------------------------------*/
function AudienceCard({ title, desc, tag }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className="rounded-2xl bg-[#0b1020] border border-white/10 p-5 shadow-[0_18px_40px_rgba(0,0,0,0.7)]"
    >
      <span className="inline-flex text-[10px] px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-200 border border-indigo-400/40 mb-3">
        {tag}
      </span>
      <h3 className="text-sm font-semibold mb-1.5">{title}</h3>
      <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ------------------------------
   CTA BLOCK
-------------------------------*/
function CTA() {
  return (
    <motion.div
      className="rounded-3xl bg-gradient-to-r from-indigo-600/80 via-sky-500/80 to-purple-600/80 p-[1px] shadow-xl shadow-indigo-700/40"
    >
      <div className="rounded-3xl bg-[#050816] px-6 py-8 lg:px-10 lg:py-9 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div>
          <h3 className="text-lg sm:text-xl font-semibold text-white">
            Ready to modernize your financial operations?
          </h3>
          <p className="text-sm text-indigo-100/80 mt-2 max-w-xl">
            Log in to BizSpend Pro and start tracking invoices, expenses, clients,
            vendors & reports in one premium system in minutes.
          </p>
        </div>

        <div className="flex gap-3">
          <MagneticButton
            onClick={() => (window.location.href = "/login")}
            className="px-5 py-2.5 rounded-xl bg-white text-sm font-semibold text-indigo-700 hover:text-indigo-800 shadow-lg"
          >
            Login to BizSpend Pro
          </MagneticButton>

          <MagneticButton
            onClick={() => (window.location.href = "/login")}
            className="px-5 py-2.5 rounded-xl border border-indigo-200/60 text-sm font-semibold text-indigo-100 hover:bg-white/10"
          >
            View Live Dashboard
          </MagneticButton>
        </div>
      </div>
    </motion.div>
  );
}
