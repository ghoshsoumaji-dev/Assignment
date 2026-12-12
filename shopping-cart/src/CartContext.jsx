import React, { createContext, useContext, useReducer } from 'react';

const CartContext = createContext();

const COUPONS = {
  SAVE10: 10,
  SAVE20: 20,
};

const initialState = {
  cart: [],
  couponCode: '',
  discountPercent: 0,
  couponMessage: '',
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existing = state.cart.find((item) => item.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        cart: [...state.cart, { ...action.payload, quantity: 1 }],
      };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter((item) => item.id !== action.payload),
      };

    case 'UPDATE_QUANTITY': {
      const { id, amount } = action.payload;
      return {
        ...state,
        cart: state.cart
          .map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + amount } : item
          )
          .filter((item) => item.quantity > 0),
      };
    }

    case 'APPLY_COUPON': {
      const code = action.payload.trim().toUpperCase();
      if (COUPONS[code]) {
        return {
          ...state,
          couponCode: code,
          discountPercent: COUPONS[code],
          couponMessage: `Coupon "${code}" applied! (${COUPONS[code]}% OFF)`,
        };
      }
      return {
        ...state,
        couponCode: '',
        discountPercent: 0,
        couponMessage: 'Invalid coupon! Try SAVE10 or SAVE20.',
      };
    }

    case 'REMOVE_COUPON':
      return {
        ...state,
        couponCode: '',
        discountPercent: 0,
        couponMessage: '',
      };

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const subtotal = state.cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discountAmount = (subtotal * state.discountPercent) / 100;
  const priceAfterDiscount = subtotal - discountAmount;
  const gstAmount = priceAfterDiscount * 0.18; // 18% GST
  const grandTotal = priceAfterDiscount + gstAmount;

  return (
    <CartContext.Provider
      value={{
        ...state,
        dispatch,
        subtotal,
        discountAmount,
        gstAmount,
        grandTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}