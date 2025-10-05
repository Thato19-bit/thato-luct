import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api";

export default function Login() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await login({ name, password }); // ✅ now matches backend
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));

      if (res.user.role === "admin") nav("/dashboard");
      else if (res.user.role === "lecturer") nav("/lecturer");
      else nav("/");
    } catch (err) {
      alert(err?.response?.data?.error || "Invalid name or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 p-6 rounded-2xl shadow-lg bg-gradient-to-br from-pink-100 via-purple-50 to-blue-50">
      <h2 className="text-2xl font-bold mb-4">Welcome back 👋</h2>
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="block text-sm font-medium">Name</label>
          <input
            className="w-full p-2 rounded border"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            className="w-full p-2 rounded border"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button
          className="px-4 py-2 rounded-full shadow bg-gradient-to-r from-pink-500 to-purple-500 text-white"
          type="submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
