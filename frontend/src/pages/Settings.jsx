// src/pages/Settings.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import { Alert, PageHeader, LabeledInput, cardClass, primaryBtn } from "../components/ui";

const Settings = () => {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const saveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.put(`/api/user/${user.user_id}`, { name, email, role: user.role });
      await refresh();
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile");
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.put("/api/user/me/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update password");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <PageHeader title="Settings" subtitle="Manage your profile and password" />

      <div className="mb-6 space-y-3">
        {error && <Alert>{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
      </div>

      <div className="space-y-6">
        {/* Profile */}
        <form onSubmit={saveProfile} className={`${cardClass} space-y-4 p-6`}>
          <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
          <LabeledInput
            id="name"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
          />
          <LabeledInput
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <p className="text-sm text-gray-500">
            Role: <span className="font-medium text-gray-700">{user?.role}</span>
          </p>
          <button type="submit" className={primaryBtn}>
            Save profile
          </button>
        </form>

        {/* Password */}
        <form onSubmit={savePassword} className={`${cardClass} space-y-4 p-6`}>
          <h2 className="text-lg font-semibold text-gray-900">Change password</h2>
          <LabeledInput
            id="currentPassword"
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <LabeledInput
            id="newPassword"
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
          />
          <button type="submit" className={primaryBtn}>
            Update password
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;