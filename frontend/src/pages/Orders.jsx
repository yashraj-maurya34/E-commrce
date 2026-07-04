import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import Spinner from '../components/Spinner.jsx';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/mine').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <p className="label">Account</p>
      <h1 className="mb-6 text-3xl font-black">Orders</h1>
      {loading ? <Spinner /> : (
        <div className="overflow-hidden rounded-md border border-ink/10 bg-white">
          {orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`} className="grid gap-2 border-b border-ink/10 p-4 hover:bg-paper md:grid-cols-4">
              <span className="font-bold">#{order._id.slice(-8)}</span>
              <span>{order.status}</span>
              <span>₹{order.totalPrice.toLocaleString('en-IN')}</span>
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
            </Link>
          ))}
          {!orders.length && <p className="p-6">No orders yet.</p>}
        </div>
      )}
    </section>
  );
}
