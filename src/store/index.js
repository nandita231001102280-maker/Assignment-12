import { configureStore } from "@reduxjs/toolkit";
import { products, cart, auth, orders, preferences } from "./slices.js";

// Custom middleware: log every action for debugging and analytics
const logger = (store) => (next) => (action) => {
  const result = next(action);
  if (import.meta.env.MODE !== "test") console.log("[action]", action.type, store.getState());
  return result;
};

// Custom middleware: save selected state after each action
const persist = (store) => (next) => (action) => {
  const result = next(action);
  const { cart, auth, preferences, orders } = store.getState();
  try {
    localStorage.setItem("shop", JSON.stringify({ cart, auth, preferences, orders: { ...orders, status: "idle", error: null } }));
  } catch { /* storage unavailable */ }
  return result;
};

export function loadState() {
  try {
    return JSON.parse(localStorage.getItem("shop")) ?? undefined;
  } catch {
    return undefined;
  }
}

export const makeStore = (preloadedState) =>
  configureStore({
    reducer: { products: products.reducer, cart: cart.reducer, auth: auth.reducer, orders: orders.reducer, preferences: preferences.reducer },
    preloadedState,
    middleware: (getDefault) => getDefault().concat(logger, persist),
  });
