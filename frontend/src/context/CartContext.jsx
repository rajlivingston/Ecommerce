import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart as fetchCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../api/cart';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (!isLoggedIn()) return;
    setLoading(true);
    try {
      const res = await fetchCart();
      setCart(res.data.data);
    } catch (e) {
      console.error('Failed to load cart', e);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const addItem = async (productId, quantity = 1) => {
    const res = await addToCart(productId, quantity);
    setCart(res.data.data);
    return res.data;
  };

  const updateItem = async (itemId, quantity) => {
    const res = await updateCartItem(itemId, quantity);
    setCart(res.data.data);
    return res.data;
  };

  const removeItem = async (itemId) => {
    const res = await removeFromCart(itemId);
    setCart(res.data.data);
    return res.data;
  };

  const emptyCart = async () => {
    await clearCart();
    setCart(null);
  };

  const totalItems = cart?.totalItems ?? 0;
  const totalAmount = cart?.totalAmount ?? 0;

  return (
    <CartContext.Provider value={{ cart, loading, loadCart, addItem, updateItem, removeItem, emptyCart, totalItems, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
