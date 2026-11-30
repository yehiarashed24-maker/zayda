import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CART_KEY = 'zayda_cart_v1';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return { storeId: null, storeName: '', items: [] };
    const parsed = JSON.parse(raw);
    return {
      storeId: parsed.storeId || null,
      storeName: parsed.storeName || '',
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { storeId: null, storeName: '', items: [] };
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const addItem = (product, quantity = 1, { replaceStore = false } = {}) => {
    const productStoreId = product.store?._id || product.store;
    const productStoreName = product.store?.name || '';

    if (cart.storeId && cart.storeId !== productStoreId && cart.items.length > 0 && !replaceStore) {
      return {
        conflict: true,
        currentStoreName: cart.storeName,
        newStoreName: productStoreName,
      };
    }

    setCart((prev) => {
      const baseItems = replaceStore || prev.storeId !== productStoreId ? [] : prev.items;
      const existing = baseItems.find((i) => i.productId === product._id);
      const maxStock = Number(product.quantityAvailable) || 1;

      const updatedItems = existing
        ? baseItems.map((i) =>
            i.productId === product._id
              ? { ...i, quantity: Math.min(maxStock, i.quantity + quantity) }
              : i
          )
        : [
            ...baseItems,
            {
              productId: product._id,
              name: product.name,
              discountedPrice: product.discountedPrice,
              originalPrice: product.originalPrice,
              image: product.images?.[0] || '/assets/gallery-box.jpg',
              maxStock,
              quantity: Math.min(maxStock, quantity),
            },
          ];

      return {
        storeId: productStoreId,
        storeName: productStoreName,
        storeCity: product.store?.city || prev.storeCity || '',
        items: updatedItems,
      };
    });

    return { conflict: false };
  };

  const updateQuantity = (productId, quantity) => {
    setCart((prev) => {
      const nextItems = prev.items
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(0, Math.min(item.maxStock, quantity)) }
            : item
        )
        .filter((item) => item.quantity > 0);

      return {
        storeId: nextItems.length > 0 ? prev.storeId : null,
        storeName: nextItems.length > 0 ? prev.storeName : '',
        items: nextItems,
      };
    });
  };

  const removeItem = (productId) => updateQuantity(productId, 0);

  const clearCart = () => setCart({ storeId: null, storeName: '', items: [] });

  const stats = useMemo(() => {
    const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = Number(
      cart.items.reduce((sum, i) => sum + i.discountedPrice * i.quantity, 0).toFixed(2)
    );
    return { itemCount, subtotal };
  }, [cart.items]);

  return (
    <CartContext.Provider
      value={{
        storeId: cart.storeId,
        storeName: cart.storeName,
        items: cart.items,
        itemCount: stats.itemCount,
        subtotal: stats.subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
