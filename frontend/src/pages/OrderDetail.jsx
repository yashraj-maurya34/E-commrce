import React from 'react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import Spinner from '../components/Spinner.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <section className="py-20"><Spinner /></section>;
  if (!order) return null;

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <div><p className="label">Order</p><h1 className="text-3xl font-black">#{order._id.slice(-8)}</h1></div>
        {order.items.map((item) => (
          <article key={item.product} className="flex gap-4 rounded-md border border-ink/10 bg-white p-3">
            <img src={item.image} alt={item.name} className="h-20 w-20 rounded-md object-cover" />
            <div><p className="font-bold">{item.name}</p><p className="text-sm text-ink/60">{item.quantity} x ₹{item.price.toLocaleString('en-IN')}</p></div>
          </article>
        ))}
      </div>
      <aside className="h-fit rounded-md border border-ink/10 bg-white p-5">
        <h2 className="text-xl font-black">Status</h2>
        <p className="mt-2 rounded-md bg-paper p-3 font-bold capitalize">{order.status}</p>
        <p className="mt-4 text-3xl font-black">₹{order.totalPrice.toLocaleString('en-IN')}</p>
        <p className="mt-2 text-sm text-ink/60">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</p>
      </aside>
    </section>
  );
}
