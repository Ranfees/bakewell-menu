import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Leaf,
  Plus,
  LogOut,
  LayoutDashboard,
  Package,
  Tags,
  ImagePlus,
  Trash2,
  Edit2,
  Milk,
  Star
} from 'lucide-react';
import api from './services/api.js';
import './style.css';

const tones = ['#f1e2c8', '#dcebd2', '#d9e8ec', '#f2dcc8', '#ecd9e6'];
const icons = ['🥟', '🍊', '🥤', '☕', '🥛'];

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function createEmptyProductForm(defaultCategoryId = '') {
  return {
    name: '',
    description: '',
    price: '',
    category: defaultCategoryId,
    milkType: 'na',
    isAvailable: true,
    isFeatured: false,
    displayOrder: 0,
    image: ''
  };
}

function App() {
  const [menu, setMenu] = useState({ categories: [], products: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent || !hasLoadedRef.current) {
      setLoading(true);
    }
    try {
      const r = await api.get('/menu');
      setMenu({
        categories: Array.isArray(r.data?.categories) ? r.data.categories : [],
        products: Array.isArray(r.data?.products) ? r.data.products : []
      });
      hasLoadedRef.current = true;
      setError('');
    } catch {
      setError('The menu is temporarily unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refresh({ silent: true });
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refresh]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home menu={menu} loading={loading} error={error} refresh={refresh} />} />
        <Route path="/menu/:slug" element={<CategoryPage menu={menu} loading={loading} error={error} refresh={refresh} />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/*" element={<Admin onMenuChange={() => refresh({ silent: true })} />} />
      </Routes>
    </BrowserRouter>
  );
}

function Home({ menu, loading, error, refresh }) {
  const [welcome, setWelcome] = useState(!sessionStorage.getItem('thanal-welcomed'));

  useEffect(() => {
    refresh({ silent: true });
  }, [refresh]);

  useEffect(() => {
    if (welcome) {
      const t = setTimeout(() => {
        setWelcome(false);
        sessionStorage.setItem('thanal-welcomed', '1');
      }, 2800);
      return () => clearTimeout(t);
    }
  }, [welcome]);

  if (welcome) {
    return (
      <main
        className="welcome"
        onClick={() => {
          setWelcome(false);
          sessionStorage.setItem('thanal-welcomed', '1');
        }}
      >
        <span className="seal">✦</span>
        <small className="mono">welcome to</small>
        <h1 className="serif">
          BakeWell
          <br />
          Bakery
        </h1>
        <small className="mono">THE NEIGHBOURHOOD COOL BAR</small>
        <div className="welcomeLine" />
        <p>Opening the menu</p>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="top">
        <Link className="brand serif" to="/">
          ✦ BakeWell Bakery
        </Link>
        <span className="mono">MENU</span>
      </header>
      <section className="hero">
        <Leaf className="leaf" />
        <span className="mono gold">THE NEIGHBOURHOOD COOL BAR</span>
        <h1 className="serif">
          Take a
          <br />
          cool break.
        </h1>
        <p>
          Something to sip.
          <br />
          Something to snack on.
        </p>
      </section>
      {menu.products.some(p => p.isFeatured) && (
        <section className="section">
          <div className="sectionhead">
            <h2 className="serif">House favourites</h2>
          </div>
          <div className="products">
            {menu.products
              .filter(p => p.isFeatured)
              .slice(0, 3)
              .map(p => (
                <ProductCard key={p._id} p={p} />
              ))}
          </div>
        </section>
      )}
      <section className="section">
        <div className="sectionhead">
          <h2 className="serif">Explore the menu</h2>
          <span className="mono">{String(menu.categories.length).padStart(2, '0')} CATEGORIES</span>
        </div>
        {error && <p className="error">{error}</p>}
        {loading && !menu.categories.length && !error && <p className="empty">Loading menu…</p>}
        <div className="cats">
          {menu.categories.map((c, i) => (
            <Link key={c._id} className="cat" to={'/menu/' + c.slug}>
              <span className="caticon" style={{ background: tones[i % tones.length] }}>
                {icons[i % icons.length]}
              </span>
              <span className="catText">
                <b>{c.name}</b>
                <small>{c.description || 'Made fresh, served with care'}</small>
              </span>
              <span className="chev">›</span>
            </Link>
          ))}
        </div>
      </section>
      <footer className="note mono">TAKE A MOMENT. MAKE IT COOL.</footer>
      <Link className="staff" to="/admin/login">
        Staff
      </Link>
    </main>
  );
}

function ProductCard({ p }) {
  return (
    <article className={'product ' + (!p.isAvailable ? 'out' : '')}>
      <div className="productImg">
        {p.image ? <img loading="lazy" src={p.image} alt={p.name} /> : <span>✦</span>}
        {p.isFeatured && (
          <i>
            <Star size={13} /> Featured
          </i>
        )}
      </div>
      <div className="pbody">
        <div className="pname">
          <b>{p.name}</b>
          <strong>₹{p.price}</strong>
        </div>
        <p>{p.description}</p>
        <div className="pfoot">
          <span className="milk">
            {p.milkType === 'na' ? (
              ''
            ) : (
              <>
                <Milk size={13} />
                {p.milkType === 'with' ? 'With milk' : 'Without milk'}
              </>
            )}
          </span>
          <span className={'tag ' + (p.isAvailable ? 'yes' : 'no')}>
            {p.isAvailable ? 'Available' : 'Out of stock'}
          </span>
        </div>
      </div>
    </article>
  );
}

function CategoryPage({ menu, loading, error, refresh }) {
  const { slug } = useParams();
  const [q, setQ] = useState('');
  const [milk, setMilk] = useState('all');
  const [availability, setAvail] = useState('all');

  useEffect(() => {
    refresh({ silent: true });
  }, [refresh, slug]);

  useEffect(() => {
    setQ('');
    setMilk('all');
    setAvail('all');
  }, [slug]);

  const categoryIndex = menu.categories.findIndex(c => c.slug === slug);
  const category = categoryIndex >= 0 ? menu.categories[categoryIndex] : null;
  const query = q.trim().toLowerCase();

  const products = category
    ? menu.products.filter(p => {
        const productCategoryId = p.category?._id || p.category;
        const matchesCategory = Boolean(productCategoryId) && String(productCategoryId) === String(category._id);
        const matchesQuery = !query || (p.name || '').toLowerCase().includes(query);
        const matchesMilk = milk === 'all' || p.milkType === milk;
        const matchesAvailability =
          availability === 'all' ||
          (availability === 'yes' && p.isAvailable) ||
          (availability === 'no' && !p.isAvailable);
        return matchesCategory && matchesQuery && matchesMilk && matchesAvailability;
      })
    : [];

  return (
    <main className="shell">
      <header className="top">
        <Link to="/" className="back">
          <ArrowLeft size={17} /> Menu
        </Link>
        <Link className="brand serif" to="/">
          BakeWell Bakery
        </Link>
      </header>
      <section className="catHero">
        <span className="mono gold">
          {category ? `MENU / ${String(categoryIndex + 1).padStart(2, '0')}` : 'MENU'}
        </span>
        <h1 className="serif">
          {loading && !category ? 'Loading…' : category ? category.name : 'Category not found'}
        </h1>
        {category?.description ? <p>{category.description}</p> : null}
      </section>
      <label className="search">
        <Search size={18} />
        <input placeholder="Search items…" value={q} onChange={e => setQ(e.target.value)} />
      </label>
      <div className="filterRow">
        <div className="chips" role="group" aria-label="Milk filter">
          {[
            ['all', 'All milk'],
            ['with', 'With milk'],
            ['without', 'Without milk'],
            ['na', 'N/A']
          ].map(([v, l]) => (
            <button
              type="button"
              onClick={() => setMilk(v)}
              className={'chip ' + (milk === v ? 'active' : '')}
              key={v}
            >
              {l}
            </button>
          ))}
        </div>
        <select
          className="avail"
          aria-label="Availability filter"
          value={availability}
          onChange={e => setAvail(e.target.value)}
        >
          <option value="all">All items</option>
          <option value="yes">Available</option>
          <option value="no">Out of stock</option>
        </select>
      </div>
      <div className="eyebrow mono">ON THE MENU</div>
      {error ? (
        <p className="error pad">{error}</p>
      ) : loading && !category ? (
        <p className="empty">Loading menu…</p>
      ) : !category ? (
        <p className="empty">
          This category is unavailable.{' '}
          <Link to="/" className="inlineLink">
            Back to menu
          </Link>
        </p>
      ) : products.length ? (
        <div className="products">
          {products.map(p => (
            <ProductCard key={p._id} p={p} />
          ))}
        </div>
      ) : (
        <p className="empty">No items match these filters.</p>
      )}
      <footer className="note">Allergies? Ask staff before ordering.</footer>
    </main>
  );
}

function Login() {
  const [username, U] = useState('');
  const [password, P] = useState('');
  const [err, E] = useState('');
  const n = useNavigate();

  return (
    <main className="login">
      <Link to="/" className="back">
        <ArrowLeft size={17} /> Menu
      </Link>
      <h1 className="serif">BakeWell Bakery</h1>
      <p>Staff sign in</p>
      <form
        className="loginBox"
        onSubmit={async e => {
          e.preventDefault();
          try {
            await api.post('/auth/login', { username, password });
            n('/admin');
          } catch (x) {
            E(x.response?.data?.error || 'Sign in failed');
          }
        }}
      >
        <label>
          Username
          <input autoComplete="username" value={username} onChange={e => U(e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => P(e.target.value)}
            required
          />
        </label>
        <p className="error">{err}</p>
        <button className="button">Sign in</button>
      </form>
    </main>
  );
}

function Admin({ onMenuChange }) {
  const [open, O] = useState(false);
  const [stats, S] = useState({});
  const [products, P] = useState([]);
  const [cats, C] = useState([]);
  const [tab, T] = useState('dash');
  const [msg, M] = useState('');
  const [edit, E] = useState(null);
  const [form, F] = useState(() => createEmptyProductForm());
  const nav = useNavigate();

  const load = useCallback(
    () =>
      Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/products'),
        api.get('/admin/categories')
      ])
        .then(([a, b, c]) => {
          S(a.data);
          P(b.data);
          C(c.data);
        })
        .catch(() => nav('/admin/login')),
    [nav]
  );

  useEffect(() => {
    api
      .get('/auth/me')
      .then(load)
      .catch(() => nav('/admin/login'));
  }, [load, nav]);

  useEffect(() => {
    if (open && !edit && !form.category && cats.length > 0) {
      F(prev => ({ ...prev, category: cats[0]._id }));
    }
  }, [open, edit, form.category, cats]);

  const save = async e => {
    e.preventDefault();
    const categoryId = form.category || cats[0]?._id || '';
    if (!categoryId) {
      M('Create a category first before adding a product');
      return;
    }
    try {
      const payload = {
        name: form.name.trim(),
        description: (form.description || '').trim(),
        price: Number(form.price),
        category: categoryId,
        milkType: form.milkType || 'na',
        isAvailable: Boolean(form.isAvailable),
        isFeatured: Boolean(form.isFeatured),
        displayOrder: Number(form.displayOrder || 0),
        image: form.image || ''
      };
      if (edit) {
        await api.put('/admin/products/' + edit, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      await load();
      await onMenuChange?.();
      E(null);
      O(false);
      F(createEmptyProductForm(cats[0]?._id || ''));
      M('Product saved');
    } catch (x) {
      M(x.response?.data?.error || 'Could not save product');
    }
  };

  const imageUpload = async f => {
    const data = new FormData();
    data.append('image', f);
    const r = await api.post('/admin/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    F(prev => ({ ...prev, image: r.data.url }));
  };

  const startEdit = p => {
    E(p?._id || null);
    O(true);
    F(
      p
        ? {
            name: p.name || '',
            description: p.description || '',
            price: p.price ?? '',
            category: p.category?._id || p.category || cats[0]?._id || '',
            milkType: p.milkType || 'na',
            isAvailable: p.isAvailable ?? true,
            isFeatured: Boolean(p.isFeatured),
            displayOrder: p.displayOrder ?? 0,
            image: p.image || ''
          }
        : createEmptyProductForm(cats[0]?._id || '')
    );
  };

  return (
    <main className="admin">
      <aside className="sidebar">
        <Link to="/" className="brand serif">
          BakeWell Bakery
        </Link>
        <button className={tab === 'dash' ? 'sel' : ''} onClick={() => T('dash')}>
          <LayoutDashboard />
          Dashboard
        </button>
        <button className={tab === 'products' ? 'sel' : ''} onClick={() => T('products')}>
          <Package />
          Products
        </button>
        <button className={tab === 'categories' ? 'sel' : ''} onClick={() => T('categories')}>
          <Tags />
          Categories
        </button>
        <button onClick={() => nav('/')}>
          <span>↗</span>View menu
        </button>
        <button
          onClick={async () => {
            await api.post('/auth/logout');
            nav('/admin/login');
          }}
        >
          <LogOut />
          Log out
        </button>
      </aside>
      <section className="adminMain">
        {msg && (
          <p className="notice" onClick={() => M('')}>
            {msg}
          </p>
        )}
        {tab === 'dash' && (
          <>
            <h1 className="serif">Dashboard</h1>
            <div className="stats">
              {[
                ['Products', stats.products],
                ['Categories', stats.categories],
                ['Available', stats.available],
                ['Out of stock', stats.outOfStock]
              ].map(([l, v]) => (
                <div className="stat" key={l}>
                  <b>{v || 0}</b>
                  <small>{l}</small>
                </div>
              ))}
            </div>
            <h2 className="serif">Recent products</h2>
            {products.slice(0, 5).map(p => (
              <AdminRow key={p._id} p={p} />
            ))}
          </>
        )}
        {tab === 'products' && (
          <>
            <div className="adminTitle">
              <h1 className="serif">Products</h1>
              <button className="button" onClick={() => startEdit(null)}>
                <Plus /> Add product
              </button>
            </div>
            {products.map(p => (
              <AdminRow
                key={p._id}
                p={p}
                edit={() => startEdit(p)}
                del={async () => {
                  if (confirm(`Delete ${p.name}?`)) {
                    await api.delete('/admin/products/' + p._id);
                    await load();
                    await onMenuChange?.();
                  }
                }}
              />
            ))}
          </>
        )}
        {tab === 'categories' && (
          <>
            <h1 className="serif">Categories</h1>
            <CategoryAdmin
              cats={cats}
              refresh={async () => {
                await load();
                await onMenuChange?.();
              }}
            />
          </>
        )}
        {open ? (
          <form className="editForm" onSubmit={save}>
            <h2 className="serif">{edit ? 'Edit' : 'Add'} product</h2>
            <label>
              Name
              <input required value={form.name} onChange={e => F({ ...form, name: e.target.value })} />
            </label>
            <label>
              Description
              <textarea
                value={form.description}
                onChange={e => F({ ...form, description: e.target.value })}
              />
            </label>
            <div className="two">
              <label>
                Price (₹)
                <input
                  type="number"
                  min="0"
                  required
                  value={form.price}
                  onChange={e => F({ ...form, price: e.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  required
                  value={form.category}
                  onChange={e => F({ ...form, category: e.target.value })}
                >
                  {cats.map(c => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Milk
              <select value={form.milkType} onChange={e => F({ ...form, milkType: e.target.value })}>
                <option value="na">Not applicable</option>
                <option value="with">With milk</option>
                <option value="without">Without milk</option>
              </select>
            </label>
            <label>
              Display order
              <input
                type="number"
                value={form.displayOrder}
                onChange={e => F({ ...form, displayOrder: e.target.value })}
              />
            </label>
            <label className="upload">
              <ImagePlus /> Upload product image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={e => e.target.files[0] && imageUpload(e.target.files[0])}
              />
            </label>
            {form.image && <img className="preview" src={form.image} alt={form.name || 'Preview'} />}
            <label className="check">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={e => F({ ...form, isFeatured: e.target.checked })}
              />{' '}
              Featured
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={e => F({ ...form, isAvailable: e.target.checked })}
              />{' '}
              Available
            </label>
            <div className="actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  E(null);
                  O(false);
                  F(createEmptyProductForm(cats[0]?._id || ''));
                }}
              >
                Cancel
              </button>
              <button className="button">Save product</button>
            </div>
          </form>
        ) : null}
      </section>
    </main>
  );
}

function AdminRow({ p, edit, del }) {
  return (
    <div className="adminRow">
      <div className="adminThumb">{p.image ? <img src={p.image} alt={p.name} /> : <span>✦</span>}</div>
      <span className="rowText">
        <b>{p.name}</b>
        <small>
          {p.category?.name} · ₹{p.price}
        </small>
      </span>
      <span className={'tag ' + (p.isAvailable ? 'yes' : 'no')}>
        {p.isAvailable ? 'Available' : 'Out of stock'}
      </span>
      {edit && (
        <>
          <button className="iconBtn" onClick={edit}>
            <Edit2 />
          </button>
          <button className="iconBtn danger" onClick={del}>
            <Trash2 />
          </button>
        </>
      )}
    </div>
  );
}

function CategoryAdmin({ cats, refresh }) {
  const [name, N] = useState('');
  const [desc, D] = useState('');

  return (
    <>
      <form
        className="categoryForm"
        onSubmit={async e => {
          e.preventDefault();
          await api.post('/admin/categories', { name: name.trim(), description: desc.trim() });
          N('');
          D('');
          refresh();
        }}
      >
        <input
          placeholder="Category name"
          value={name}
          onChange={e => N(e.target.value)}
          required
        />
        <input placeholder="Description" value={desc} onChange={e => D(e.target.value)} />
        <button className="button">
          <Plus /> Add category
        </button>
      </form>
      {cats.map((c, i) => (
        <div className="adminRow" key={c._id}>
          <span className="rowText">
            <b>{c.name}</b>
            <small>{c.description}</small>
          </span>
          <button
            className="button secondary"
            onClick={async () => {
              const updatedName = prompt('Category name', c.name);
              if (updatedName && updatedName.trim()) {
                await api.put('/admin/categories/' + c._id, {
                  name: updatedName.trim(),
                  slug: slugify(updatedName)
                });
                refresh();
              }
            }}
          >
            Edit
          </button>
          <button
            className="button secondary"
            onClick={async () => {
              await api.put('/admin/categories/' + c._id, { isActive: !c.isActive });
              refresh();
            }}
          >
            {c.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button
            className="button secondary"
            disabled={!i}
            onClick={async () => {
              await Promise.all([
                api.put('/admin/categories/' + c._id, { displayOrder: i - 1 }),
                api.put('/admin/categories/' + cats[i - 1]._id, { displayOrder: i })
              ]);
              refresh();
            }}
          >
            ↑
          </button>
          <button
            className="button secondary"
            disabled={i === cats.length - 1}
            onClick={async () => {
              await Promise.all([
                api.put('/admin/categories/' + c._id, { displayOrder: i + 1 }),
                api.put('/admin/categories/' + cats[i + 1]._id, { displayOrder: i })
              ]);
              refresh();
            }}
          >
            ↓
          </button>
          <button
            className="iconBtn danger"
            onClick={async () => {
              if (confirm('Delete this category? Products must be reassigned first.')) {
                try {
                  await api.delete('/admin/categories/' + c._id);
                  refresh();
                } catch (e) {
                  alert(e.response?.data?.error || 'Could not delete');
                }
              }
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
