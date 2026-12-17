import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Link, Navigate, useParams, useNavigate, useLocation } from "react-router-dom";
import { fetchProducts, addToCart, setQuantity, login, logout, placeOrder, setPreference } from "./store/slices.js";
import { selectById, selectFiltered, selectCategories, selectCartItems, selectTotals } from "./store/selectors.js";

const money = (n) => `$${n.toFixed(2)}`;

function Products() {
  const dispatch = useDispatch();
  const list = useSelector(selectFiltered);
  const categories = useSelector(selectCategories);
  const { search, category, sort } = useSelector((s) => s.preferences);
  const change = (e) => dispatch(setPreference({ [e.target.name]: e.target.value }));

  return (
    <>
      <input name="search" aria-label="Search" placeholder="Search products" value={search} onChange={change} />
      <select name="category" aria-label="Category" value={category} onChange={change}>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select name="sort" aria-label="Sort" value={sort} onChange={change}>
        <option value="default">Default order</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </select>
      {list.length === 0 && <p>No products found.</p>}
      <div className="grid">
        {list.map((p) => (
          <article key={p.id}>
            <img src={p.image} alt="" />
            <Link to={`/products/${p.id}`}>{p.title}</Link>
            <p>{money(p.price)}</p>
            <button onClick={() => dispatch(addToCart(p.id))}>Add to cart</button>
          </article>
        ))}
      </div>
    </>
  );
}

function Details() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const p = useSelector((s) => selectById(s, Number(id)));
  if (!p) return <p>Product not found.</p>;
  return (
    <article>
      <img src={p.image} alt={p.title} />
      <h2>{p.title}</h2>
      <p>{p.category}</p>
      <p>{p.description}</p>
      <p>{money(p.price)} (rating {p.rating?.rate})</p>
      <button onClick={() => dispatch(addToCart(p.id))}>Add to cart</button>
    </article>
  );
}

function Cart() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectTotals);
  if (!items.length) return <p>Your cart is empty.</p>;
  return (
    <>
      {items.map((i) => (
        <p key={i.id}>
          {i.title}: {money(i.price)}{" "}
          <button aria-label="Decrease" onClick={() => dispatch(setQuantity({ id: i.id, qty: i.qty - 1 }))}>−</button> {i.qty}{" "}
          <button aria-label="Increase" onClick={() => dispatch(setQuantity({ id: i.id, qty: i.qty + 1 }))}>+</button>{" "}
          <button onClick={() => dispatch(setQuantity({ id: i.id, qty: 0 }))}>Remove</button>
        </p>
      ))}
      <p>Subtotal: {money(totals.subtotal)}</p>
      <p>Discount: {money(totals.discount)}</p>
      <p>Tax (18%): {money(totals.tax)}</p>
      <h3>Final price: {money(totals.total)}</h3>
      <Link to="/checkout">Proceed to checkout</Link>
    </>
  );
}

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const items = useSelector(selectCartItems);
  const { total } = useSelector(selectTotals);
  const { status, error } = useSelector((s) => s.orders);
  const [address, setAddress] = useState("");

  async function submit(e) {
    e.preventDefault();
    const summary = items.map((i) => ({ id: i.id, title: i.title, qty: i.qty }));
    const result = await dispatch(placeOrder({ user, address, items: summary, total }));
    if (placeOrder.fulfilled.match(result)) navigate("/orders", { state: { placed: result.payload.id } });
  }

  if (!items.length) return <p>Your cart is empty.</p>;
  return (
    <form onSubmit={submit}>
      <h2>Checkout: {money(total)}</h2>
      <textarea aria-label="Delivery address" placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
      <button disabled={status === "loading"}>{status === "loading" ? "Placing order..." : "Place order"}</button>
      {status === "failed" && <p className="error">{error}</p>}
    </form>
  );
}

function Orders() {
  const user = useSelector((s) => s.auth.user);
  const all = useSelector((s) => s.orders.list);
  const placed = useLocation().state?.placed;
  const mine = all.filter((o) => o.user === user);
  return (
    <>
      {placed && <p className="success">Order {placed} confirmed!</p>}
      <h2>Order history</h2>
      {!mine.length && <p>No orders yet.</p>}
      {mine.map((o) => (
        <article key={o.id}>
          <h3>Order {o.id}</h3>
          <p>{o.date}, {money(o.total)}</p>
          <p>{o.items.map((i) => `${i.title} × ${i.qty}`).join(", ")}</p>
        </article>
      ))}
    </>
  );
}

function Login() {
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) dispatch(login(name.trim())); }}>
      <input aria-label="Username" placeholder="Username" value={name} onChange={(e) => setName(e.target.value)} required />
      <button>Log in</button>
    </form>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const count = useSelector((s) => Object.values(s.cart).reduce((a, b) => a + b, 0));
  const { status, error } = useSelector((s) => s.products);

  useEffect(() => { dispatch(fetchProducts()); }, [dispatch]);

  // Show the login form in place of a protected page
  const protect = (page) => (user ? page : <Login />);

  return (
    <main>
      <nav>
        <Link to="/">Products</Link>
        <Link to="/cart">Cart ({count})</Link>
        <Link to="/orders">Orders</Link>
        {user ? <button onClick={() => dispatch(logout())}>Log out {user}</button> : <Link to="/login">Log in</Link>}
      </nav>
      {status === "loading" && <p>Loading products...</p>}
      {status === "failed" && <p className="error">{error} <button onClick={() => dispatch(fetchProducts())}>Retry</button></p>}
      {status === "succeeded" && <p className="success">Products loaded.</p>}
      <Routes>
        <Route path="/" element={status === "succeeded" && <Products />} />
        <Route path="/products/:id" element={status === "succeeded" && <Details />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/checkout" element={protect(<Checkout />)} />
        <Route path="/orders" element={protect(<Orders />)} />
      </Routes>
    </main>
  );
}
