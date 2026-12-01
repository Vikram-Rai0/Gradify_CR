// src/pages/auth/UserForm.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { CiUser, CiVoicemail, CiUnlock } from "react-icons/ci";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";

// Shared styles: defined once, reused by every input
const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01a799] focus-visible:ring-offset-2";
const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#01a799] focus:outline-none focus:ring-2 focus:ring-[#01a799]/30";

// Small reusable component: label + icon + input (+ optional show/hide button)
// Concept: one component replaces 4 copy-pasted blocks, so a style change is made once.
const Field = ({ label, icon: Icon, name, type = "text", value, onChange, placeholder, autoComplete, toggle }) => (
  <div>
    <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-700">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#456882]" />
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputClass} ${toggle ? "pr-10" : ""}`}
        required
      />
      {toggle && (
        <button
          type="button"
          onClick={toggle.onClick}
          aria-label={toggle.visible ? "Hide password" : "Show password"}
          className={`absolute right-3 top-1/2 -translate-y-1/2 rounded text-gray-500 hover:text-[#1B3C53] ${focusRing}`}
        >
          {toggle.visible ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
        </button>
      )}
    </div>
  </div>
);

const UserForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();
  const [isSignUp, setIsSignUp] = useState(location.pathname === "/signup");
  const [formdata, setFormData] = useState({
    name: "",
    role: "Student",
    email: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    setIsSignUp(location.pathname === "/signup");
    setError("");
  }, [location.pathname]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        if (formdata.password !== formdata.confirm) {
          setError("Passwords do not match.");
          return; // "finally" below still runs and stops the loading state
        }
        if (formdata.password.length < 8) {
          setError("Password must be at least 8 characters.");
          return;
        }

        const res = await api.post("/api/authverify/signup", {
          name: formdata.name,
          email: formdata.email,
          password: formdata.password,
          role: formdata.role,
        });
        setUser(res.data.user);
        navigate("/home");
      } else {
        const res = await api.post("/api/authverify/login", {
          email: formdata.email,
          password: formdata.password,
        });
        setUser(res.data.user);
        const dest = location.state?.from || (res.data.user?.role === "Admin" ? "/dlayout" : "/home");
        navigate(dest);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f8fa] px-4 py-10">
      <div className="flex w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        {/* ---------- Left: image panel (desktop only) ---------- */}
        <div className="relative hidden md:block md:w-1/2">
          <img src="/login.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#1B3C53]/95 via-[#1B3C53]/60 to-[#1B3C53]/20 p-8 text-white">
            <h2 className="text-3xl font-bold tracking-tight">
              {isSignUp ? "Welcome to Gradify" : "Welcome back"}
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">
              {isSignUp
                ? "Join a community of learners and educators."
                : "Sign in to pick up where you left off."}
            </p>
          </div>
        </div>

        {/* ---------- Right: form ---------- */}
        <div className="flex w-full items-center p-6 sm:p-10 md:w-1/2">
          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
            <div className="mb-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#1B3C53]">
                {isSignUp ? "Create your account" : "Log in to your account"}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {isSignUp ? "It only takes a minute." : "Enter your email and password."}
              </p>
            </div>

            {/* role="alert" makes screen readers announce the error right away */}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {isSignUp && (
              <>
                <Field
                  label="Full name"
                  icon={CiUser}
                  name="name"
                  value={formdata.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  autoComplete="name"
                />
                <div>
                  <label htmlFor="role" className="mb-1.5 block text-sm font-medium text-gray-700">
                    I am a
                  </label>
                  <select
                    id="role"
                    name="role"
                    value={formdata.role}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-[#01a799] focus:outline-none focus:ring-2 focus:ring-[#01a799]/30"
                    required
                  >
                    <option value="Student">Student</option>
                    <option value="Instructor">Instructor</option>
                    <option value="Supervisor">Supervisor</option>
                  </select>
                </div>
              </>
            )}

            <Field
              label="Email"
              icon={CiVoicemail}
              name="email"
              type="email"
              value={formdata.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
            />

            <Field
              label="Password"
              icon={CiUnlock}
              name="password"
              type={showPassword ? "text" : "password"}
              value={formdata.password}
              onChange={handleChange}
              placeholder={isSignUp ? "At least 8 characters" : "Your password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              toggle={{ visible: showPassword, onClick: () => setShowPassword(!showPassword) }}
            />

            {isSignUp && (
              <Field
                label="Confirm password"
                icon={CiUnlock}
                name="confirm"
                type={showConfirm ? "text" : "password"}
                value={formdata.confirm}
                onChange={handleChange}
                placeholder="Type your password again"
                autoComplete="new-password"
                toggle={{ visible: showConfirm, onClick: () => setShowConfirm(!showConfirm) }}
              />
            )}

            {!isSignUp && (
              <Link
                to="/forgot-password"
                className="self-end text-sm font-medium text-[#456882] hover:text-[#1B3C53] hover:underline"
              >
                Forgot password?
              </Link>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-1 w-full rounded-lg py-2.5 text-sm font-semibold text-white transition ${focusRing} ${
                loading ? "cursor-not-allowed bg-gray-400" : "bg-[#1B3C53] hover:bg-[#456882]"
              }`}
            >
              {loading ? "Please wait..." : isSignUp ? "Create account" : "Log in"}
            </button>

            <p className="text-center text-sm text-gray-600">
              {isSignUp ? "Already have an account?" : "New to Gradify?"}
              <Link
                to={isSignUp ? "/login" : "/signup"}
                className="ml-1 font-medium text-[#1B3C53] hover:underline"
              >
                {isSignUp ? "Log in" : "Sign up"}
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserForm;