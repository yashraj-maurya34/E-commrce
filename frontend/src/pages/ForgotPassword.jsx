import React from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult('');
    try {
      const data = await forgotPassword(email);
      setResult(data.resetUrl || data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create reset link');
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="space-y-4 rounded-md border border-ink/10 bg-white p-6">
        <div><p className="label">Account recovery</p><h1 className="text-3xl font-black">Forgot password</h1></div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {result && <p className="break-words rounded-md bg-green-50 p-3 text-sm text-green-800">{result}</p>}
        <label><span className="label">Email</span><input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <button className="btn-primary w-full">Get reset link</button>
        <Link to="/login" className="block text-sm font-bold text-ocean">Back to login</Link>
      </form>
    </section>
  );
}
