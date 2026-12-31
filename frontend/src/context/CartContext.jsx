import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

const getInitialCart = () => {
  try {
    const savedCart = localStorage.getItem("drone-market-cart");

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Savat ma'lumotlarini o'qishda xatolik:", error);
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(getInitialCart);

  // Savat o'zgarganda localStorage'ga saqlash
  useEffect(() => {
    localStorage.setItem("drone-market-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Mahsulotni savatga qo'shish
  const addToCart = (product) => {
    if (!product?._id) {
      return;
    }

    setCartItems((currentItems) => {
      const existingProduct = currentItems.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return currentItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  // Mahsulot miqdorini o'zgartirish
  const updateQuantity = (productId, quantity) => {
    const newQuantity = Math.max(1, Math.floor(Number(quantity) || 1));

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item._id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Savatdan mahsulotni olib tashlash
  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item._id !== productId)
    );
  };

  // Savatni tozalash
  const clearCart = () => {
    setCartItems([]);
  };

  // Savatdagi mahsulotlarning umumiy soni
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Savatdagi mahsulotlarning umumiy narxi
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      cartItems,
      totalItems,
      totalPrice,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [cartItems, totalItems, totalPrice]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart CartProvider ichida ishlatilishi kerak.");
  }

  return context;
}
