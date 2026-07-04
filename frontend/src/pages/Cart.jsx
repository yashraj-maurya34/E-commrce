import React from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { items, updateQty, removeItem, subtotal, shipping, tax, total } = useCart();

  //const { items } = useCart();

console.log("Cart Page Items:", items);
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
      <div>
        <p className="label">Shopping bag</p>
        <h1 className="mb-6 text-3xl font-black">Cart</h1>
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.product} className="grid grid-cols-[86px_1fr_auto] gap-4 rounded-md border border-ink/10 bg-white p-3">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-md object-cover" />
              <div>
                <Link className="font-bold hover:text-ocean" to={`/products/${item.slug}`}>{item.name}</Link>
                <p className="text-sm text-ink/60">₹{item.price.toLocaleString('en-IN')}</p>
                <input className="field mt-2 max-w-24" type="number" min="1" value={item.quantity} onChange={(e) => updateQty(item.product, Number(e.target.value))} />
              </div>
              <button className="btn-secondary px-3 self-start" onClick={() => removeItem(item.product)} title="Remove">
                <Trash2 className="h-4 w-4" />
              </button>
            </article>
          ))}
          {!items.length && <p className="rounded-md border border-ink/10 bg-white p-6">Your cart is empty.</p>}
        </div>
      </div>
      <aside className="h-fit rounded-md border border-ink/10 bg-white p-5">
        <h2 className="mb-4 text-xl font-black">Summary</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>₹{subtotal.toLocaleString('en-IN')}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>₹{shipping.toLocaleString('en-IN')}</dd></div>
          <div className="flex justify-between"><dt>GST</dt><dd>₹{tax.toLocaleString('en-IN')}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-black"><dt>Total</dt><dd>₹{total.toLocaleString('en-IN')}</dd></div>
        </dl>
        <Link className="btn-primary mt-5 w-full" to="/checkout">Checkout</Link>
      </aside>
    </section>
  );
}
