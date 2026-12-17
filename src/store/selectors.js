import { createSelector } from "@reduxjs/toolkit";
import { productsAdapter } from "./slices.js";

export const { selectAll, selectById, selectEntities } = productsAdapter.getSelectors((s) => s.products);

export const selectFiltered = createSelector([selectAll, (s) => s.preferences], (list, { search, category, sort }) => {
  const result = list.filter(
    (p) => (category === "All" || p.category === category) && p.title.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === "low") result.sort((a, b) => a.price - b.price);
  if (sort === "high") result.sort((a, b) => b.price - a.price);
  return result;
});

export const selectCategories = createSelector([selectAll], (list) => ["All", ...new Set(list.map((p) => p.category))]);

export const selectCartItems = createSelector([(s) => s.cart, selectEntities], (cart, entities) =>
  Object.entries(cart).filter(([id]) => entities[id]).map(([id, qty]) => ({ ...entities[id], qty }))
);

// 10% discount from $100, then 18% tax
export const selectTotals = createSelector([selectCartItems], (items) => {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = subtotal >= 100 ? subtotal * 0.1 : 0;
  const tax = (subtotal - discount) * 0.18;
  return { subtotal, discount, tax, total: subtotal - discount + tax };
});
