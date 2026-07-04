// import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
     localStorage.setItem('cart', JSON.stringify(items));
   }, [items]);

   useEffect(() => {
  console.log("Items State:", items);
}, [items]);
 
  const addItem = (product, quantity = 1) => {
     console.log("addItem called");
     console.log(product);
    setItems((current) => {
      const exists = current.find((item) => item.product === product._id);
      if (exists) {
        return current.map((item) =>
          item.product === product._id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.countInStock) }
            : item
        );
      }
      return [
        ...current,
        {
          product: product._id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0]?.url,
          price: product.price,
          quantity
        }
      ];
    });
  };
  

  const updateQty = (product, quantity) => {
    setItems((current) =>
      current.map((item) => (item.product === product ? { ...item, quantity } : item))
    );
  };

  const removeItem = (product) => {
    setItems((current) => current.filter((item) => item.product !== product));
  };

  const clearCart = () => setItems([]);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const tax = Number((subtotal * 0.18).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  const value = useMemo(
    () => ({ items, addItem, updateQty, removeItem, clearCart, subtotal, shipping, tax, total }),
    [items, subtotal, shipping, tax, total]
  );
console.log("CartProvider Render:", items);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
