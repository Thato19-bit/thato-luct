import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api"; // assuming api.js has register function

export default function Register() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await register({ name, password, role });
      console.log("Register response:", res);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      nav("/dashboard");
    } catch (err) {
      console.error("Register error:", err.response?.data || err.message);
      alert(err?.response?.data?.error || "Register failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="card p-3">
      <h3>Register</h3>
      <form onSubmit={onSubmit}>
        <div className="mb-2">
          <label>Name</label>
          <input className="form-control" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="mb-2">
          <label>Password</label>
          <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div className="mb-2">
          <label>Role</label>
          <select className="form-control" value={role} onChange={e => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="lecturer">Lecturer</option>
            <option value="prl">PRL</option>
            <option value="pl">PL</option>
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
