import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/client";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestOTP = async () => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api.post("/api/user/forgot-password", { email });
      setMessage(res.data.otp ? `${res.data.message} Dev OTP: ${res.data.otp}` : res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError("");
    setLoading(true);
    try {
      await api.post("/api/user/reset-password", { email, otp, newPassword });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-xl font-bold text-center mb-4">Forgot Password</h2>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        {message && <p className="text-sm text-green-700 mb-3">{message}</p>}

        {step === 1 && (
          <>
            <input
              type="email"
              className="w-full border p-2 rounded mb-3"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button
              className="w-full bg-blue-600 text-white py-2 rounded disabled:bg-gray-400"
              onClick={handleRequestOTP}
              disabled={loading || !email}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              type="text"
              className="w-full border p-2 rounded mb-3"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <input
              type="password"
              className="w-full border p-2 rounded mb-3"
              placeholder="Enter new password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              className="w-full bg-green-600 text-white py-2 rounded disabled:bg-gray-400"
              onClick={handleResetPassword}
              disabled={loading}
            >
              {loading ? "Saving..." : "Reset Password"}
            </button>
          </>
        )}
        <p className="text-center text-sm mt-4">
          <Link to="/login" className="text-blue-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
