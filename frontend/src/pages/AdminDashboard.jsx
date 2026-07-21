import React from "react";
import { BarChart3, Boxes, IndianRupee, PackagePlus, RefreshCw, ShoppingCart, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

const emptyProduct = {
  name: '',
  brand: '',
  category: 'Electronics',
  description: '',
  price: '',
  compareAtPrice: '',
  countInStock: '',
  featured: false,
  images: []
};

const statuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
const categories = ['Electronics', 'Fashion', 'Footwear', 'Home', 'Beauty'];

const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState({ daily: [], byStatus: [], topProducts: [] });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [product, setProduct] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [pageError, setPageError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const maxDailyRevenue = useMemo(
    () => Math.max(...analytics.daily.map((item) => item.revenue), 1),
    [analytics.daily]
  );

  const load = async () => {
    setLoading(true);
    setPageError('');
    try {
      const [summaryRes, analyticsRes, productRes, orderRes, userRes] = await Promise.all([
        api.get('/admin/summary'),
        api.get('/admin/analytics/sales?days=30'),
        api.get('/products?limit=48'),
        api.get('/orders'),
        api.get('/users')
      ]);
      setSummary(summaryRes.data);
      setAnalytics(analyticsRes.data);
      setProducts(productRes.data.products);
      setOrders(orderRes.data.orders);
      setUsers(userRes.data.users);
    } catch (err) {
      setPageError(err.response?.data?.message || 'Admin dashboard failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    setUploadError('');
    setUploading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const { data } = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProduct((current) => ({ ...current, images: [...current.images, data.image] }));
      setMessage('Image uploaded successfully');
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const body = {
      ...product,
      price: Number(product.price),
      compareAtPrice: Number(product.compareAtPrice || 0),
      countInStock: Number(product.countInStock)
    };

    if (editingId) {
      await api.patch(`/products/${editingId}`, body);
      setMessage('Product updated successfully');
    } else {
      await api.post('/products', body);
      setMessage('Product created successfully');
    }

    setProduct(emptyProduct);
    setEditingId(null);
    await load();
  };

  const editProduct = (item) => {
    setEditingId(item._id);
    setProduct({
      name: item.name || '',
      brand: item.brand || '',
      category: item.category || 'Electronics',
      description: item.description || '',
      price: item.price || '',
      compareAtPrice: item.compareAtPrice || '',
      countInStock: item.countInStock || 0,
      featured: Boolean(item.featured),
      images: item.images || []
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    setMessage('Product deleted successfully');
    await load();
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    setMessage(status === 'cancelled' ? 'Order cancelled' : 'Order status updated');
    await load();
  };

  const updateUser = async (id, payload) => {
    await api.patch(`/users/${id}`, payload);
    setMessage('User updated successfully');
    await load();
  };

  const statCards = [
    ['Total Users', summary?.totals?.users || 0, Users],
    ['Total Products', summary?.totals?.products || 0, Boxes],
    ['Total Orders', summary?.totals?.orders || 0, ShoppingCart],
    ['Total Revenue', money(summary?.totals?.revenue), IndianRupee]
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div><p className="label">Admin</p><h1 className="text-3xl font-black">Store dashboard</h1></div>
        <button className="btn-secondary" onClick={load} disabled={loading}><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {pageError && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{pageError}</p>}
      {uploadError && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{uploadError}</p>}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(([label, value, Icon]) => (
          <article key={label} className="rounded-md border border-ink/10 bg-white p-5">
            <Icon className="mb-3 h-5 w-5 text-ocean" />
            <p className="label">{label}</p>
            <p className="mt-1 text-2xl font-black">{value}</p>
          </article>
        ))}
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-md border border-ink/10 bg-white p-5">
          <div className="mb-4 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-clay" /><h2 className="text-xl font-black">Revenue graph</h2></div>
          <div className="flex h-52 items-end gap-2 border-b border-ink/10 pb-2">
            {analytics.daily.length ? analytics.daily.map((day) => (
              <div key={day._id} className="flex flex-1 flex-col items-center gap-2">
                <div className="w-full rounded-t bg-ocean" style={{ height: `${Math.max((day.revenue / maxDailyRevenue) * 180, 6)}px` }} title={`${day._id}: ${money(day.revenue)}`} />
                <span className="text-[10px] text-ink/50">{day._id.slice(5)}</span>
              </div>
            )) : <p className="self-center text-sm text-ink/60">No sales data yet.</p>}
          </div>
        </section>
        <section className="rounded-md border border-ink/10 bg-white p-5">
          <h2 className="mb-3 text-xl font-black">Sales report</h2>
          <div className="space-y-3">
            {analytics.topProducts.map((item) => (
              <div key={item._id} className="rounded-md bg-paper p-3">
                <p className="font-bold">{item.name}</p>
                <p className="text-sm text-ink/60">{item.quantity} sold � {money(item.revenue)}</p>
              </div>
            ))}
            {!analytics.topProducts.length && <p className="text-sm text-ink/60">No top products yet.</p>}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <form onSubmit={saveProduct} className="space-y-3 rounded-md border border-ink/10 bg-white p-5">
          <h2 className="text-xl font-black">{editingId ? 'Edit product' : 'Add product'}</h2>
          <label><span className="label">Name</span><input className="field mt-1" value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} required /></label>
          <label><span className="label">Brand</span><input className="field mt-1" value={product.brand} onChange={(e) => setProduct({ ...product, brand: e.target.value })} /></label>
          <label><span className="label">Category</span><select className="field mt-1" value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <div className="grid grid-cols-3 gap-3">
            <label><span className="label">Price</span><input className="field mt-1" type="number" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value })} required /></label>
            <label><span className="label">Compare</span><input className="field mt-1" type="number" value={product.compareAtPrice} onChange={(e) => setProduct({ ...product, compareAtPrice: e.target.value })} /></label>
            <label><span className="label">Stock</span><input className="field mt-1" type="number" value={product.countInStock} onChange={(e) => setProduct({ ...product, countInStock: e.target.value })} required /></label>
          </div>
          <label><span className="label">Description</span><textarea className="field mt-1 min-h-28" value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} required /></label>
          <label className="block rounded-md border border-dashed border-ink/20 p-3 text-sm font-bold">
            Upload image
            <input className="mt-2 block text-sm" type="file" accept="image/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            {uploading && <p className="mt-2 text-sm text-ink/60">Uploading image...</p>}
          </label>
          {!!product.images.length && <div className="flex flex-wrap gap-2">{product.images.map((img) => <img key={img.url} src={img.url} alt="" className="h-16 w-16 rounded object-cover" />)}</div>}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={product.featured} onChange={(e) => setProduct({ ...product, featured: e.target.checked })} /> Featured</label>
          <div className="flex gap-2">
            <button className="btn-primary flex-1"><PackagePlus className="h-4 w-4" /> {editingId ? 'Update product' : 'Create product'}</button>
            {editingId && <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setProduct(emptyProduct); }}>Cancel</button>}
          </div>
        </form>

        <div className="space-y-6">
          <section className="rounded-md border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-xl font-black">Manage inventory</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {products.map((item) => (
                <div key={item._id} className="rounded-md bg-paper p-3">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-sm text-ink/60">{money(item.price)} � {item.countInStock} in stock</p>
                  <div className="mt-3 flex gap-2">
                    <button className="btn-secondary px-3 py-1.5" onClick={() => editProduct(item)}>Edit</button>
                    <button className="btn-secondary px-3 py-1.5 text-red-700" onClick={() => deleteProduct(item._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-xl font-black">Order management</h2>
            <div className="space-y-2">
              {orders.map((order) => (
                <div key={order._id} className="grid gap-2 rounded-md bg-paper p-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                  <span className="font-bold">#{order._id.slice(-8)} � {money(order.totalPrice)}</span>
                  <span className="capitalize">{order.user?.name || 'Customer'} � {order.status}</span>
                  <select className="field" value={order.status} onChange={(e) => updateStatus(order._id, e.target.value)}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-xl font-black">User management</h2>
            <div className="space-y-2">
              {users.map((item) => (
                <div key={item._id} className="grid gap-2 rounded-md bg-paper p-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                  <div><p className="font-bold">{item.name}</p><p className="text-sm text-ink/60">{item.email}</p></div>
                  <select className="field" value={item.role} onChange={(e) => updateUser(item._id, { role: e.target.value })}>
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                  <button className="btn-secondary" onClick={() => updateUser(item._id, { isActive: !item.isActive })}>{item.isActive ? 'Deactivate' : 'Activate'}</button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}