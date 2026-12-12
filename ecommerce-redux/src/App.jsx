import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  setSearch,
  setCategory,
  setSortBy,
  addToCart,
  updateQuantity,
  removeFromCart,
  applyDiscount,
  clearCart,
  login,
  logout,
  placeOrder,
  selectAllProducts,
  selectFilteredProducts,
  selectCartTotals,
} from './store';
import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const { status, error, search, category, sortBy } = useSelector((state) => state.products);
  const allProducts = useSelector(selectAllProducts);
  const products = useSelector(selectFilteredProducts);
  const cartItems = useSelector((state) => state.cart.items);
  const discountPercent = useSelector((state) => state.cart.discountPercent);
  const totals = useSelector(selectCartTotals);
  const user = useSelector((state) => state.auth.user);
  const orderHistory = useSelector((state) => state.orders.history);

  const [view, setView] = useState('shop'); // 'shop' | 'cart' | 'orders' | 'login'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [coupon, setCoupon] = useState('');
  const [username, setUsername] = useState('');
  const [orderMessage, setOrderMessage] = useState('');

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProducts());
  }, [status, dispatch]);

  const categories = ['all', ...new Set(allProducts.map((p) => p.category))];

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'SAVE10') {
      dispatch(applyDiscount(10));
    } else {
      alert('Use coupon code SAVE10 for 10% off!');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    dispatch(login({ name: username.trim() }));
    setUsername('');
    setView('shop');
  };

  const handleCheckout = () => {
    if (!user) {
      setView('login');
      return;
    }
    const newOrder = {
      id: 'ORD-' + Date.now().toString().slice(-5),
      date: new Date().toLocaleString(),
      items: cartItems,
      total: totals.finalTotal.toFixed(2),
    };
    dispatch(placeOrder(newOrder));
    dispatch(clearCart());
    setOrderMessage(`Order ${newOrder.id} confirmed! Total paid: $${newOrder.total}`);
    setView('orders');
  };

  return (
    <div className="ecom-app">
      <header className="ecom-header">
        <h1 onClick={() => setView('shop')} style={{ cursor: 'pointer' }}>
          Redux E-Store
        </h1>
        <nav className="ecom-nav">
          <button className={view === 'shop' ? 'active' : ''} onClick={() => setView('shop')}>
            Shop
          </button>
          <button className={view === 'cart' ? 'active' : ''} onClick={() => setView('cart')}>
            Cart ({totals.totalItems})
          </button>
          <button className={view === 'orders' ? 'active' : ''} onClick={() => setView('orders')}>
            Orders ({orderHistory.length})
          </button>
          {user ? (
            <button className="logout-btn" onClick={() => dispatch(logout())}>
              Logout ({user.name})
            </button>
          ) : (
            <button className={view === 'login' ? 'active' : ''} onClick={() => setView('login')}>
              Login
            </button>
          )}
        </nav>
      </header>

      {/* SHOP VIEW */}
      {view === 'shop' && (
        <main>
          <div className="controls">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => dispatch(setSearch(e.target.value))}
            />
            <select value={category} onChange={(e) => dispatch(setCategory(e.target.value))}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.toUpperCase()}
                </option>
              ))}
            </select>
            <select value={sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {status === 'loading' && <div className="status-box">Loading products from Fake Store API...</div>}
          {status === 'failed' && (
            <div className="error-box">
              {error} <button onClick={() => dispatch(fetchProducts())}>Retry</button>
            </div>
          )}
          {status === 'succeeded' && products.length === 0 && (
            <div className="status-box">No products found matching your filter.</div>
          )}

          <div className="product-grid">
            {products.map((p) => (
              <div key={p.id} className="product-card">
                <img src={p.image} alt={p.title} onClick={() => setSelectedProduct(p)} />
                <span className="cat-tag">{p.category}</span>
                <h3 onClick={() => setSelectedProduct(p)}>{p.title}</h3>
                <p className="price">${p.price.toFixed(2)}</p>
                <button className="add-btn" onClick={() => dispatch(addToCart(p))}>
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* CART VIEW */}
      {view === 'cart' && (
        <main className="panel">
          <h2>Your Shopping Cart</h2>
          {cartItems.length === 0 ? (
            <p className="empty-msg">Your cart is empty.</p>
          ) : (
            <>
              <div className="cart-list">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-row">
                    <img src={item.image} alt={item.title} />
                    <div className="cart-info">
                      <h4>{item.title}</h4>
                      <p>${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="qty-controls">
                      <button onClick={() => dispatch(updateQuantity({ id: item.id, delta: -1 }))}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ id: item.id, delta: 1 }))}>+</button>
                    </div>
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                    <button className="del-btn" onClick={() => dispatch(removeFromCart(item.id))}>✕</button>
                  </div>
                ))}
              </div>

              <div className="coupon-row">
                <input
                  type="text"
                  placeholder="Enter coupon (SAVE10)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <button onClick={handleApplyCoupon}>Apply</button>
              </div>

              <div className="summary-box">
                <p>Subtotal: <strong>${totals.subtotal.toFixed(2)}</strong></p>
                <p>Discount ({discountPercent}%): <strong>-${totals.discount.toFixed(2)}</strong></p>
                <p>Tax (18% GST): <strong>+${totals.tax.toFixed(2)}</strong></p>
                <h3>Final Total: ${totals.finalTotal.toFixed(2)}</h3>
                <button className="checkout-btn" onClick={handleCheckout}>
                  {user ? 'Confirm & Place Order' : 'Login to Checkout'}
                </button>
              </div>
            </>
          )}
        </main>
      )}

      {/* PROTECTED ORDERS VIEW */}
      {view === 'orders' && (
        <main className="panel">
          <h2>Order History</h2>
          {!user ? (
            <div className="protected-box">
              <p>Please log in to view your order history.</p>
              <button className="checkout-btn" onClick={() => setView('login')}>Go to Login</button>
            </div>
          ) : (
            <>
              {orderMessage && <div className="success-banner">{orderMessage}</div>}
              {orderHistory.length === 0 ? (
                <p className="empty-msg">No orders placed yet.</p>
              ) : (
                orderHistory.map((ord) => (
                  <div key={ord.id} className="order-card">
                    <div className="order-top">
                      <strong>{ord.id}</strong>
                      <span>{ord.date}</span>
                      <strong className="price">${ord.total}</strong>
                    </div>
                    <p>{ord.items.length} item(s) ordered</p>
                  </div>
                ))
              )}
            </>
          )}
        </main>
      )}

      {/* LOGIN VIEW */}
      {view === 'login' && (
        <main className="panel login-panel">
          <h2>Simulated Login</h2>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Enter your name..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <button type="submit" className="checkout-btn">Login</button>
          </form>
        </main>
      )}

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>✕</button>
            <img src={selectedProduct.image} alt={selectedProduct.title} className="modal-img" />
            <h2>{selectedProduct.title}</h2>
            <p className="cat-tag">{selectedProduct.category}</p>
            <p className="modal-desc">{selectedProduct.description}</p>
            <h3 className="price">${selectedProduct.price.toFixed(2)}</h3>
            <button
              className="add-btn"
              onClick={() => {
                dispatch(addToCart(selectedProduct));
                setSelectedProduct(null);
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}