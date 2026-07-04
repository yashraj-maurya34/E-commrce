import React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="space-y-4 rounded-md border border-ink/10 bg-white p-6">
        <div><p className="label">Create account</p><h1 className="text-3xl font-black">Register</h1></div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label><span className="label">Name</span><input className="field mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label><span className="label">Email</span><input className="field mt-1" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label><span className="label">Password</span><input className="field mt-1" type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        <button className="btn-primary w-full" disabled={loading}>Create account</button>
        <p className="text-sm text-ink/60">Already registered? <Link className="font-bold text-ocean" to="/login">Login</Link></p>
      </form>
    </section>
  );
}
