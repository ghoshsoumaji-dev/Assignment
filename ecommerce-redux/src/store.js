import {
  configureStore,
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
} from '@reduxjs/toolkit';

// 1. Custom Logger Middleware
const loggerMiddleware = (store) => (next) => (action) => {
  console.log('[Redux Action]:', action.type, action.payload ?? '');
  return next(action);
};

// 2. Products Slice (createEntityAdapter + createAsyncThunk)
const productsAdapter = createEntityAdapter();

export const fetchProducts = createAsyncThunk('products/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await fetch('https://fakestoreapi.com/products');
    if (!res.ok) throw new Error('Failed to fetch products from Fake Store API');
    return await res.json();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState: productsAdapter.getInitialState({
    status: 'idle',
    error: null,
    search: '',
    category: 'all',
    sortBy: 'default',
  }),
  reducers: {
    setSearch: (state, action) => { state.search = action.payload; },
    setCategory: (state, action) => { state.category = action.payload; },
    setSortBy: (state, action) => { state.sortBy = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { setSearch, setCategory, setSortBy } = productsSlice.actions;

// 3. Cart Slice (with LocalStorage Persistence)
const loadCart = () => {
  try {
    const saved = localStorage.getItem('redux_ecom_cart');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCart(),
    discountPercent: 0,
  },
  reducers: {
    addToCart: (state, action) => {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      localStorage.setItem('redux_ecom_cart', JSON.stringify(state.items));
    },
    updateQuantity: (state, action) => {
      const { id, delta } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
          state.items = state.items.filter((i) => i.id !== id);
        }
      }
      localStorage.setItem('redux_ecom_cart', JSON.stringify(state.items));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      localStorage.setItem('redux_ecom_cart', JSON.stringify(state.items));
    },
    applyDiscount: (state, action) => {
      state.discountPercent = action.payload;
    },
    clearCart: (state) => {
      state.items = [];
      state.discountPercent = 0;
      localStorage.removeItem('redux_ecom_cart');
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, applyDiscount, clearCart } = cartSlice.actions;

// 4. Auth Slice (Simulated Session)
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('redux_ecom_user') || 'null'),
  },
  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      localStorage.setItem('redux_ecom_user', JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.user = null;
      localStorage.removeItem('redux_ecom_user');
    },
  },
});

export const { login, logout } = authSlice.actions;

// 5. Orders Slice
const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    history: JSON.parse(localStorage.getItem('redux_ecom_orders') || '[]'),
  },
  reducers: {
    placeOrder: (state, action) => {
      state.history.unshift(action.payload);
      localStorage.setItem('redux_ecom_orders', JSON.stringify(state.history));
    },
  },
});

export const { placeOrder } = ordersSlice.actions;

// 6. Memoized Selectors
const productsSelectors = productsAdapter.getSelectors((state) => state.products);

export const selectAllProducts = productsSelectors.selectAll;

export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    (state) => state.products.search,
    (state) => state.products.category,
    (state) => state.products.sortBy,
  ],
  (products, search, category, sortBy) => {
    let result = products.filter((p) => {
      const matchCat = category === 'all' || p.category === category;
      const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
    if (sortBy === 'price-asc') result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result = [...result].sort((a, b) => b.price - a.price);
    return result;
  }
);

export const selectCartTotals = createSelector(
  [(state) => state.cart.items, (state) => state.cart.discountPercent],
  (items, discountPercent) => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discount = (subtotal * discountPercent) / 100;
    const taxable = subtotal - discount;
    const tax = taxable * 0.18;
    const finalTotal = taxable + tax;
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    return { subtotal, discount, tax, finalTotal, totalItems };
  }
);

// 7. Configure Store
export const store = configureStore({
  reducer: {
    products: productsSlice.reducer,
    cart: cartSlice.reducer,
    auth: authSlice.reducer,
    orders: ordersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(loggerMiddleware),
});