import React from 'react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await resetPassword(token, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="space-y-4 rounded-md border border-ink/10 bg-white p-6">
        <div><p className="label">Account recovery</p><h1 className="text-3xl font-black">Reset password</h1></div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label><span className="label">New password</span><input className="field mt-1" type="password" minLength="8" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="btn-primary w-full">Save password</button>
      </form>
    </section>
  );
}
