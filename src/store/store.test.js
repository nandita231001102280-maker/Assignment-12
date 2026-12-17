import { describe, it, expect, vi, afterEach } from "vitest";
import { makeStore } from "./index.js";
import { addToCart, fetchProducts, placeOrder } from "./slices.js";
import { selectTotals } from "./selectors.js";

const product = { id: 1, title: "Bag", price: 100, category: "bags" };
const mockFetch = (ok) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => [product] }));
afterEach(() => vi.unstubAllGlobals());

describe("store", () => {
  it("adds to the cart", () => {
    const store = makeStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    expect(store.getState().cart[1]).toBe(2);
  });

  it("loads products and calculates totals", async () => {
    mockFetch(true);
    const store = makeStore();
    await store.dispatch(fetchProducts());
    store.dispatch(addToCart(1));
    expect(store.getState().products.status).toBe("succeeded");
    expect(selectTotals(store.getState()).total).toBeCloseTo(106.2);
  });

  it("handles a failed request", async () => {
    mockFetch(false);
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe("failed");
  });

  it("clears the cart after an order", async () => {
    const store = makeStore();
    store.dispatch(addToCart(1));
    await store.dispatch(placeOrder({ user: "a", address: "Home", items: [], total: 1 }));
    expect(store.getState().cart).toEqual({});
    expect(store.getState().orders.list).toHaveLength(1);
  });
});
