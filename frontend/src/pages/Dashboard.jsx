import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const emptyAddress = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' };

export default function Dashboard() {
  const { user, updateProfile, refreshMe } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [addresses, setAddresses] = useState(user?.addresses?.length ? user.addresses : [emptyAddress]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    refreshMe();
    api.get('/orders/mine').then(({ data }) => setOrders(data.orders));
  }, []);

  useEffect(() => {
    setProfile({ name: user?.name || '', phone: user?.phone || '' });
    setAddresses(user?.addresses?.length ? user.addresses : [emptyAddress]);
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    await updateProfile({ ...profile, addresses });
    setMessage('Profile updated');
  };

  const updateAddress = (index, key, value) => {
    setAddresses((current) => current.map((item, i) => i === index ? { ...item, [key]: value } : item));
  };

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
      <form onSubmit={save} className="space-y-5">
        <div><p className="label">Account</p><h1 className="text-3xl font-black">Dashboard</h1></div>
        {message && <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        <div className="grid gap-4 rounded-md border border-ink/10 bg-white p-5 md:grid-cols-2">
          <label><span className="label">Name</span><input className="field mt-1" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required /></label>
          <label><span className="label">Phone</span><input className="field mt-1" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
        </div>
        <div className="space-y-4 rounded-md border border-ink/10 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">Addresses</h2>
            <button type="button" className="btn-secondary" onClick={() => setAddresses([...addresses, emptyAddress])}>Add address</button>
          </div>
          {addresses.map((address, index) => (
            <div key={index} className="grid gap-3 border-t border-ink/10 pt-4 md:grid-cols-2">
              {Object.entries(address).map(([key, value]) => (
                <label key={key} className={key === 'line1' || key === 'line2' ? 'md:col-span-2' : ''}>
                  <span className="label">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input className="field mt-1" value={value || ''} onChange={(e) => updateAddress(index, key, e.target.value)} />
                </label>
              ))}
            </div>
          ))}
        </div>
        <button className="btn-primary">Save profile</button>
      </form>
      <aside className="h-fit space-y-4 rounded-md border border-ink/10 bg-white p-5">
        <h2 className="text-xl font-black">Order tracking</h2>
        {orders.slice(0, 5).map((order) => (
          <Link key={order._id} to={`/orders/${order._id}`} className="block rounded-md bg-paper p-3">
            <p className="font-bold">#{order._id.slice(-8)}</p>
            <p className="text-sm capitalize text-ink/60">{order.status}</p>
          </Link>
        ))}
        {!orders.length && <p className="text-sm text-ink/60">No orders yet.</p>}
      </aside>
    </section>
  );
}
