import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const result = await api('/auth/token/', { method: 'POST', body: JSON.stringify({ username, password }) });
      onLogin(result.token);
    } catch (err) { setError('Sign-in failed. Check your username and password.'); }
  }
  return <main className="login-wrap"><form className="login-card" onSubmit={submit}>
    <div className="brand-mark">S</div><p className="eyebrow">INVENTORY, IN CONTROL</p><h1>Welcome back</h1>
    <p className="muted">Sign in with your Django account to manage your stock.</p>
    <label>Username<input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
    <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
    {error && <p className="error">{error}</p>}<button className="primary full">Sign in <span>→</span></button>
  </form></main>;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('stockpilot-token'));
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', sku: '', price: '', quantity: '', low_stock_threshold: '5' });
  const [saleForm, setSaleForm] = useState({ product: '', quantity: '1', customer_name: '' });

  const load = useCallback(async () => {
    try {
      const [productData, saleData, supplierData] = await Promise.all([
        api('/products/?ordering=name', { token }), api('/sales/', { token }), api('/suppliers/', { token }),
      ]);
      setProducts(productData.results || productData);
      setSales(saleData.results || saleData);
      setSuppliers(supplierData.results || supplierData);
      setError('');
    } catch (err) { setError(err.message); }
  }, [token]);

  useEffect(() => { if (token) load(); }, [token, load]);
  const onLogin = (value) => { localStorage.setItem('stockpilot-token', value); setToken(value); };
  const logout = () => { localStorage.removeItem('stockpilot-token'); setToken(null); };
  const filtered = useMemo(() => products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const stockValue = products.reduce((sum, p) => sum + Number(p.stock_value), 0);
  const lowStock = products.filter((p) => p.is_low_stock).length;

  async function addProduct(event) {
    event.preventDefault(); setNotice(''); setError('');
    try {
      await api('/products/', { token, method: 'POST', body: JSON.stringify({ ...form, price: Number(form.price), quantity: Number(form.quantity), low_stock_threshold: Number(form.low_stock_threshold) }) });
      setForm({ name: '', sku: '', price: '', quantity: '', low_stock_threshold: '5' });
      setNotice('Product added successfully.'); await load();
    } catch (err) { setError(err.message); }
  }

  async function recordSale(event) {
    event.preventDefault(); setNotice(''); setError('');
    try {
      await api('/sales/', { token, method: 'POST', body: JSON.stringify({ ...saleForm, product: Number(saleForm.product), quantity: Number(saleForm.quantity) }) });
      setSaleForm({ product: '', quantity: '1', customer_name: '' });
      setNotice('Sale recorded and stock updated.'); await load();
    } catch (err) { setError(err.message); }
  }

  if (!token) return <Login onLogin={onLogin} />;
  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#top"><span className="brand-mark small">S</span> stockpilot</a>
      <div className="nav-label">WORKSPACE</div><a className="nav-item active" href="#overview"><span>▦</span> Overview</a><a className="nav-item" href="#inventory"><span>▤</span> Inventory</a><a className="nav-item" href="#sales"><span>↗</span> Sales</a>
      <div className="side-bottom"><div className="avatar">SP</div><div><strong>Store manager</strong><small>Inventory team</small></div><button className="icon-button" onClick={logout} aria-label="Sign out" title="Sign out">↪</button></div>
    </aside>
    <main className="main" id="top"><header className="topbar"><div><span className="breadcrumb">Workspace&nbsp; / &nbsp;Overview</span><h1>Good day <span className="wave">✦</span></h1><p className="muted">Here’s what’s happening with your store today.</p></div><button className="primary" onClick={() => document.getElementById('add-product')?.scrollIntoView({ behavior: 'smooth' })}>＋ Add product</button></header>
      {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
      <section className="stats" id="overview">
        <article className="stat-card"><div className="stat-top"><span>Total products</span><i>▤</i></div><strong>{products.length}</strong><small>Across your catalog</small></article>
        <article className="stat-card"><div className="stat-top"><span>Inventory value</span><i>$</i></div><strong>{money(stockValue)}</strong><small>Based on current stock</small></article>
        <article className="stat-card"><div className="stat-top"><span>Low stock items</span><i className="orange">!</i></div><strong>{lowStock}</strong><small>At or below reorder level</small></article>
        <article className="stat-card"><div className="stat-top"><span>Sales recorded</span><i className="green">↗</i></div><strong>{sales.length}</strong><small>All-time transactions</small></article>
      </section>
      <section className="content-grid" id="inventory"><article className="panel inventory-panel"><div className="panel-heading"><div><h2>Inventory</h2><p className="muted">Your products and current stock levels</p></div><label className="search"><span>⌕</span><input aria-label="Search inventory" placeholder="Search products..." value={query} onChange={(e) => setQuery(e.target.value)} /></label></div>
        <div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>PRICE</th><th>IN STOCK</th><th>STATUS</th></tr></thead><tbody>
          {filtered.map((p) => <tr key={p.id}><td><div className="product-cell"><span className="product-icon">{p.name.slice(0, 1).toUpperCase()}</span><div><strong>{p.name}</strong><small>{p.supplier_name || 'No supplier'}</small></div></div></td><td className="sku">{p.sku}</td><td>{money(p.price)}</td><td>{p.quantity}</td><td><span className={`pill ${p.is_low_stock ? 'warning' : 'good'}`}><i />{p.is_low_stock ? 'Low stock' : 'In stock'}</span></td></tr>)}
          {!filtered.length && <tr><td className="empty" colSpan="5">No products found. Add your first product below.</td></tr>}
        </tbody></table></div>
      </article>
      <aside className="panel side-panel"><div><h2>Quick actions</h2><p className="muted">Keep your store up to date</p></div>
        <form id="add-product" className="compact-form" onSubmit={addProduct}><h3>Add a product</h3><label>Product name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>SKU<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required /></label><div className="form-row"><label>Price<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label><label>Quantity<input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required /></label></div><label>Supplier<select value={form.supplier || ''} onChange={(e) => setForm({ ...form, supplier: e.target.value || null })}><option value="">No supplier</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><button className="primary full">Save product <span>→</span></button></form>
        <form id="sales" className="compact-form sale-form" onSubmit={recordSale}><h3>Record a sale</h3><label>Product<select value={saleForm.product} onChange={(e) => setSaleForm({ ...saleForm, product: e.target.value })} required><option value="">Choose product</option>{products.filter((p) => p.quantity > 0).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.quantity} available</option>)}</select></label><div className="form-row"><label>Quantity<input type="number" min="1" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} required /></label><label>Customer<input value={saleForm.customer_name} onChange={(e) => setSaleForm({ ...saleForm, customer_name: e.target.value })} placeholder="Optional" /></label></div><button className="secondary full">＋ Record sale</button></form>
      </aside></section>
      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent sales</h2><p className="muted">Latest transactions in your store</p></div><span className="count-badge">{sales.length} total</span></div><div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>QTY</th><th>CUSTOMER</th><th>TOTAL</th><th>DATE</th></tr></thead><tbody>{sales.slice(0, 5).map((sale) => <tr key={sale.id}><td><strong>{sale.product_name}</strong></td><td className="sku">{sale.sku}</td><td>{sale.quantity}</td><td>{sale.customer_name || 'Walk-in'}</td><td><strong>{money(sale.total_amount)}</strong></td><td>{new Date(sale.created_at).toLocaleDateString()}</td></tr>)}{!sales.length && <tr><td className="empty" colSpan="6">No sales recorded yet.</td></tr>}</tbody></table></div></section>
      <footer>StockPilot <span>·</span> Inventory that keeps you moving</footer>
    </main>
  </div>;
}
