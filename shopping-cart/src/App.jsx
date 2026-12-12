import React, { useState } from 'react';
import { CartProvider, useCart } from './CartContext';
import './App.css';

const PRODUCTS = [
  { id: 1, name: 'Wireless Headphones', price: 2499, category: 'Electronics' },
  { id: 2, name: 'Mechanical Keyboard', price: 3499, category: 'Electronics' },
  { id: 3, name: 'Running Sneakers', price: 2999, category: 'Footwear' },
  { id: 4, name: 'Oversized Graphic Tee', price: 799, category: 'Clothing' },
  { id: 5, name: 'Smart Watch', price: 4999, category: 'Accessories' },
  { id: 6, name: 'Laptop Backpack', price: 1499, category: 'Accessories' },
];

function ShoppingApp() {
  const {
    cart,
    couponCode,
    discountPercent,
    couponMessage,
    dispatch,
    subtotal,
    discountAmount,
    gstAmount,
    grandTotal,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    dispatch({ type: 'APPLY_COUPON', payload: couponInput });
  };

  return (
    <div className="shop-container">
      <header className="shop-header">
        <h1>Online Shopping Cart</h1>
        <span className="cart-badge">
          Items in Cart: {cart.reduce((total, item) => total + item.quantity, 0)}
        </span>
      </header>

      <div className="shop-layout">
        {/* Product List */}
        <section className="products-section">
          <h2>Products</h2>
          <div className="products-grid">
            {PRODUCTS.map((product) => (
              <div key={product.id} className="product-card">
                <span className="category-tag">{product.category}</span>
                <h3>{product.name}</h3>
                <p className="price">₹{product.price.toLocaleString()}</p>
                <button
                  onClick={() =>
                    dispatch({ type: 'ADD_TO_CART', payload: product })
                  }
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Cart Summary */}
        <aside className="cart-section">
          <h2>Your Cart</h2>

          {cart.length === 0 ? (
            <p className="empty-cart">Your cart is empty. Add some products!</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div>
                      <h4>{item.name}</h4>
                      <p>
                        ₹{item.price.toLocaleString()} × {item.quantity} ={' '}
                        <strong>
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </strong>
                      </p>
                    </div>
                    <div className="cart-controls">
                      <button
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_QUANTITY',
                            payload: { id: item.id, amount: -1 },
                          })
                        }
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_QUANTITY',
                            payload: { id: item.id, amount: 1 },
                          })
                        }
                      >
                        +
                      </button>
                      <button
                        className="remove-btn"
                        onClick={() =>
                          dispatch({
                            type: 'REMOVE_FROM_CART',
                            payload: item.id,
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Section */}
              <form className="coupon-box" onSubmit={handleApplyCoupon}>
                <input
                  type="text"
                  placeholder="Coupon (SAVE10 or SAVE20)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="submit">Apply</button>
                {couponCode && (
                  <button
                    type="button"
                    className="remove-coupon-btn"
                    onClick={() => {
                      dispatch({ type: 'REMOVE_COUPON' });
                      setCouponInput('');
                    }}
                  >
                    ✕
                  </button>
                )}
              </form>
              {couponMessage && (
                <p
                  className={
                    discountPercent > 0 ? 'coupon-success' : 'coupon-error'
                  }
                >
                  {couponMessage}
                </p>
              )}

              {/* Bill Summary */}
              <div className="bill-summary">
                <div className="bill-row">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discountPercent > 0 && (
                  <div className="bill-row discount">
                    <span>Discount ({discountPercent}%):</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="bill-row">
                  <span>GST (18%):</span>
                  <span>+₹{gstAmount.toFixed(2)}</span>
                </div>
                <hr />
                <div className="bill-row grand-total">
                  <span>Grand Total:</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <ShoppingApp />
    </CartProvider>
  );
}