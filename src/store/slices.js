import { createSlice, createAsyncThunk, createEntityAdapter, nanoid } from "@reduxjs/toolkit";

export const productsAdapter = createEntityAdapter();

export const fetchProducts = createAsyncThunk("products/fetch", async () => {
  const res = await fetch("https://fakestoreapi.com/products");
  if (!res.ok) throw new Error("Could not load products");
  return res.json();
});

export const products = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState({ status: "idle", error: null }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; });
  },
});

export const cart = createSlice({
  name: "cart",
  initialState: {}, // { productId: quantity }
  reducers: {
    addToCart: (state, { payload }) => { state[payload] = (state[payload] || 0) + 1; },
    setQuantity: (state, { payload: { id, qty } }) => {
      if (qty > 0) state[id] = qty;
      else delete state[id];
    },
  },
  extraReducers: (builder) => { builder.addCase("orders/place/fulfilled", () => ({})); },
});

export const auth = createSlice({
  name: "auth",
  initialState: { user: null },
  reducers: {
    login: (state, { payload }) => { state.user = payload; },
    logout: (state) => { state.user = null; },
  },
});

// Simulated server call
export const placeOrder = createAsyncThunk("orders/place", async ({ user, address, items, total }) => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (!address.trim()) throw new Error("Address is required");
  return { id: nanoid(8), user, address, items, total, date: new Date().toLocaleString() };
});

export const orders = createSlice({
  name: "orders",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(placeOrder.fulfilled, (state, action) => { state.status = "succeeded"; state.list.unshift(action.payload); })
      .addCase(placeOrder.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; });
  },
});

export const preferences = createSlice({
  name: "preferences",
  initialState: { search: "", category: "All", sort: "default" },
  reducers: { setPreference: (state, { payload }) => ({ ...state, ...payload }) },
});

export const { addToCart, setQuantity } = cart.actions;
export const { login, logout } = auth.actions;
export const { setPreference } = preferences.actions;
