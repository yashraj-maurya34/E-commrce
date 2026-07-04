import React from 'react';
import { CreditCard, HandCoins } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Checkout() {
  const cart = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [error, setError] = useState('');
  const [address, setAddress] = useState({
    fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India'
  });
  const [addressIndex, setAddressIndex] = useState('');

  const loadRazorpay = () =>
    new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const placeOrder = async (paymentResult) => {
    const { data } = await api.post('/orders', {
      items: cart.items.map(({ product, quantity }) => ({ product, quantity })),
      shippingAddress: address,
      paymentMethod,
      paymentResult
    });
    cart.clearCart();
    navigate(`/orders/${data.order._id}`);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (paymentMethod === 'cod') return await placeOrder();
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Unable to load Razorpay');
      const { data } = await api.post('/payments/razorpay/order', { amount: cart.total });
      const options = {
        key: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: 'INR',
        name: 'Modern Commerce',
        order_id: data.order.id,
        handler: async (response) => {
          await api.post('/payments/razorpay/verify', response);
          await placeOrder({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          });
        }
      };
      new window.Razorpay(options).open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Checkout failed');
    }
  };

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
      <form onSubmit={submit} className="space-y-6">
        <div><p className="label">Checkout</p><h1 className="text-3xl font-black">Shipping and payment</h1></div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {!!user?.addresses?.length && (
          <label className="block rounded-md border border-ink/10 bg-white p-5">
            <span className="label">Saved addresses</span>
            <select
              className="field mt-2"
              value={addressIndex}
              onChange={(e) => {
                setAddressIndex(e.target.value);
                if (e.target.value !== '') setAddress(user.addresses[Number(e.target.value)]);
              }}
            >
              <option value="">Enter a new address</option>
              {user.addresses.map((item, index) => (
                <option key={index} value={index}>{item.fullName} - {item.city}</option>
              ))}
            </select>
          </label>
        )}
        <div className="grid gap-4 rounded-md border border-ink/10 bg-white p-5 md:grid-cols-2">
          {Object.entries(address).map(([key, value]) => (
            <label key={key} className={key === 'line1' || key === 'line2' ? 'md:col-span-2' : ''}>
              <span className="label">{key.replace(/([A-Z])/g, ' $1')}</span>
              <input className="field mt-1" value={value} onChange={(e) => setAddress({ ...address, [key]: e.target.value })} required={!['line2'].includes(key)} />
            </label>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setPaymentMethod('cod')} className={paymentMethod === 'cod' ? 'btn-primary' : 'btn-secondary'}>
            <HandCoins className="h-4 w-4" /> Cash on Delivery
          </button>
          <button type="button" onClick={() => setPaymentMethod('razorpay')} className={paymentMethod === 'razorpay' ? 'btn-primary' : 'btn-secondary'}>
            <CreditCard className="h-4 w-4" /> Razorpay
          </button>
        </div>
        <button className="btn-primary" disabled={!cart.items.length}>Place order</button>
      </form>
      <aside className="h-fit rounded-md border border-ink/10 bg-white p-5">
        <h2 className="mb-4 text-xl font-black">Order total</h2>
        <p className="text-4xl font-black">₹{cart.total.toLocaleString('en-IN')}</p>
        <p className="mt-2 text-sm text-ink/60">{cart.items.length} item groups in this order</p>
      </aside>
    </section>
  );
}
