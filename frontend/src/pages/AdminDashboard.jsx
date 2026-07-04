import React from 'react';
import { ImagePlus, PackagePlus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';

const emptyProduct = {
  name: '', brand: '', category: 'Electronics', description: '', price: '', compareAtPrice: '', countInStock: '', featured: false, images: []
};

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [product, setProduct] = useState(emptyProduct);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);


  const load = async () => {
    const [productRes, orderRes] = await Promise.all([api.get('/products?limit=48'), api.get('/orders')]);
    setProducts(productRes.data.products);
    setOrders(orderRes.data.orders);
  };

  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    const form = new FormData();
    form.append('image', file);
    const { data } = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    setProduct((current) => ({ ...current, images: [...current.images, data.image] }));
  };

  const create = async (e) => {
  e.preventDefault();

  const body = {
    ...product,
    price: Number(product.price),
    compareAtPrice: Number(product.compareAtPrice || 0),
    countInStock: Number(product.countInStock),
  };

  try {
    if (editingId) {
      await api.patch(`/products/${editingId}`, body);
      setMessage("Product updated successfully");
    } else {
      await api.post("/products", body);
      setMessage("Product created successfully");
    }

    setProduct(emptyProduct);
    setEditingId(null);
    load();

  } catch (err) {
    console.log(err);
    alert("Something went wrong");
  }
};
  const deleteProduct = async (id) => {
  const confirmDelete = window.confirm("Are you sure you want to delete this product?");

  if (!confirmDelete) return;

  try {
    await api.delete(`/products/${id}`);
    setMessage("Product deleted successfully");
    load();
  } catch (err) {
    console.error(err);
    alert("Delete failed");
  }
};
const editProduct = (item) => {
  setEditingId(item._id);

  setProduct({
    name: item.name,
    brand: item.brand,
    category: item.category,
    description: item.description,
    price: item.price,
    compareAtPrice: item.compareAtPrice,
    countInStock: item.countInStock,
    featured: item.featured,
    images: item.images || [],
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

const cancelEdit = () => {
  setEditingId(null);
  setProduct(emptyProduct);
};

  const updateStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    load();
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div><p className="label">Admin</p><h1 className="text-3xl font-black">Store dashboard</h1></div>
        <button className="btn-secondary" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <form onSubmit={create} className="space-y-3 rounded-md border border-ink/10 bg-white p-5">
          <h2 className="text-xl font-black">New product</h2>
          {['name', 'brand', 'category', 'price', 'compareAtPrice', 'countInStock'].map((key) => (
            <label key={key}><span className="label">{key.replace(/([A-Z])/g, ' $1')}</span><input className="field mt-1" value={product[key]} onChange={(e) => setProduct({ ...product, [key]: e.target.value })} required={!['brand', 'compareAtPrice'].includes(key)} /></label>
          ))}
          <label><span className="label">Description</span><textarea className="field mt-1 min-h-28" value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} required /></label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-ink/20 p-3 text-sm font-bold">
            <ImagePlus className="h-4 w-4" /> Upload image
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-ink/20 p-3 text-sm font-bold"></label>
            {product.images.length > 0 && (
  <div className="flex gap-2 flex-wrap">
    {product.images.map((img, index) => (
      <img
        key={index}
        src={img.url}
        alt=""
        className="w-20 h-20 rounded object-cover border"
      />
    ))}
  </div>
)}
            <input className="hidden" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={product.featured} onChange={(e) => setProduct({ ...product, featured: e.target.checked })} /> Featured</label>
          <button className="btn-primary w-full"><PackagePlus className="h-4 w-4" /> Create product</button>
        </form>
        <div className="space-y-6">
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-xl font-black">Orders</h2>
            <div className="space-y-2">
              {orders.slice(0, 8).map((order) => (
                <div key={order._id} className="grid gap-2 rounded-md bg-paper p-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                  <span className="font-bold">#{order._id.slice(-8)} · ₹{order.totalPrice.toLocaleString('en-IN')}</span>
                  <span className="capitalize">{order.status}</span>
                  <select className="field" value={order.status} onChange={(e) => updateStatus(order._id, e.target.value)}>
                    {['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-xl font-black">Products</h2>
            <div className="grid gap-2 sm:grid-cols-2">
             {products.slice(0, 10).map((item) => (
  <div
    key={item._id}
    className="rounded-md bg-paper p-3 flex justify-between items-center"
  >
    <div>
      <p className="font-bold">{item.name}</p>

      <p className="text-sm text-ink/60">
        ₹{item.price.toLocaleString("en-IN")} · {item.countInStock} in stock
      </p>
    </div>

    <div className="flex gap-2">
      <button
        onClick={() => editProduct(item)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
      >
        Edit
      </button>

      <button
        onClick={() => deleteProduct(item._id)}
        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
      >
        Delete
      </button>
    </div>
  </div>
))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
