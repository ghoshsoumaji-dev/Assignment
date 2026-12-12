import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useParams,
  useNavigate,
} from 'react-router-dom';
import './App.css';

const INITIAL_TASKS = [
  {
    id: 1,
    header: 'Complete React Router Assignment',
    description: 'Build Task Manager with dynamic routes and protected route.',
    priority: 'High',
    category: 'Academic',
    raisedAt: '12 Dec 2026, 10:00 AM',
    dueDate: '2026-08-28',
    status: 'Pending',
  },
  {
    id: 2,
    header: 'Evening Gym Session',
    description: 'Back and Triceps workout + cardio.',
    priority: 'Medium',
    category: 'Personal',
    raisedAt: '12 Dec 2026, 11:30 AM',
    dueDate: '2026-12-15',
    status: 'Raised',
  },
  {
    id: 3,
    header: 'Submit Database Lab Report',
    description: 'Finalize ER diagrams and SQL queries.',
    priority: 'Low',
    category: 'Academic',
    raisedAt: '10 Dec 2026, 02:15 PM',
    dueDate: '2026-12-11',
    status: 'Closed',
  },
];

// Simulated JWT Generator
function generateSimulatedJWT(username) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: username,
      role: 'user',
      iat: Math.floor(Date.now() / 1000),
    })
  );
  const signature = btoa('simulated_secret_key_2026');
  return `${header}.${payload}.${signature}`;
}

// Password Strength Checker
function getPasswordStrength(password) {
  if (!password) return { label: '', className: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { label: 'Weak', className: 'weak' };
  if (score <= 4) return { label: 'Medium', className: 'medium' };
  return { label: 'Strong', className: 'strong' };
}

// Protected Route (Redirects to /login if not authenticated)
function ProtectedRoute({ auth, children }) {
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Login Page
function Login({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});

  const strength = getPasswordStrength(password);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!username.trim()) newErrors.username = 'Username is required.';
    if (!password.trim()) newErrors.password = 'Password is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const token = generateSimulatedJWT(username.trim());
    onLogin({ username: username.trim(), token, rememberMe });
    navigate('/');
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>Task Manager Login</h2>
        <p className="login-subtitle">Sign in to access your protected dashboard</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setErrors({ ...errors, username: '' });
              }}
            />
            {errors.username && <span className="error-text">{errors.username}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors({ ...errors, password: '' });
              }}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}

            {password && (
              <div className="strength-box">
                <div className={`strength-bar ${strength.className}`}></div>
                <span className={`strength-label ${strength.className}`}>
                  Password Strength: <strong>{strength.label}</strong>
                </span>
              </div>
            )}
          </div>

          <label className="remember-row">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me (save session in Local Storage)
          </label>

          <button type="submit" className="btn submit-btn full-width">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

// 1. Dashboard Page
function Dashboard({ tasks, auth }) {
  const total = tasks.length;
  const raised = tasks.filter((t) => t.status === 'Raised').length;
  const pending = tasks.filter((t) => t.status === 'Pending').length;
  const closed = tasks.filter((t) => t.status === 'Closed').length;

  return (
    <div className="page">
      <h2>Dashboard Overview</h2>
      <div className="token-banner">
        <strong>Welcome, {auth.username}!</strong>
        <p>
          Simulated JWT Token: <code>{auth.token.slice(0, 45)}...</code>
        </p>
      </div>
      <div className="stats-grid">
        <div className="stat-card"><span>Total Tasks</span><strong>{total}</strong></div>
        <div className="stat-card raised"><span>Raised</span><strong>{raised}</strong></div>
        <div className="stat-card pending"><span>Pending</span><strong>{pending}</strong></div>
        <div className="stat-card closed"><span>Completed</span><strong>{closed}</strong></div>
      </div>
    </div>
  );
}

// 2. Tasks List Page
function Tasks({ tasks, onComplete, onDelete }) {
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredTasks = tasks.filter((task) => {
    return (
      (filterPriority === 'All' || task.priority === filterPriority) &&
      (filterCategory === 'All' || task.category === filterCategory) &&
      (filterStatus === 'All' || task.status === filterStatus)
    );
  });

  return (
    <div className="page">
      <h2>All Tasks</h2>
      <div className="filters">
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="All">All Categories</option>
          <option value="Academic">Academic</option>
          <option value="Personal">Personal</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Raised">Raised</option>
          <option value="Pending">Pending</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <p className="empty-msg">No tasks match the selected filters.</p>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-top">
                <h3>{task.header}</h3>
                <span className={`badge ${task.priority.toLowerCase()}`}>{task.priority}</span>
              </div>
              <p className="task-meta">
                {task.category} • Due: {task.dueDate} • Status: <strong>{task.status}</strong>
              </p>
              <div className="task-actions">
                <Link to={`/tasks/${task.id}`} className="btn view-btn">View / Edit</Link>
                {task.status !== 'Closed' && (
                  <button className="btn complete-btn" onClick={() => onComplete(task.id)}>
                    Mark Complete
                  </button>
                )}
                <button className="btn delete-btn" onClick={() => onDelete(task.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 3. Add Task Page
function AddTask({ onAdd }) {
  const navigate = useNavigate();
  const [header, setHeader] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Academic');
  const [dueDate, setDueDate] = useState('2026-08-28');
  const [status, setStatus] = useState('Raised');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!header.trim()) return;

    onAdd({
      id: Date.now(),
      header,
      description,
      priority,
      category,
      raisedAt: new Date().toLocaleString(),
      dueDate,
      status,
    });
    navigate('/tasks');
  };

  return (
    <div className="page">
      <h2>Add New Task</h2>
      <form className="task-form" onSubmit={handleSubmit}>
        <label>Task Header</label>
        <input type="text" placeholder="Enter task title..." value={header} onChange={(e) => setHeader(e.target.value)} required />

        <label>Task Description</label>
        <textarea rows="3" placeholder="Enter task details..." value={description} onChange={(e) => setDescription(e.target.value)} required />

        <div className="form-row">
          <div>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Academic">Academic</option>
              <option value="Personal">Personal</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          </div>
          <div>
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Raised">Raised</option>
              <option value="Pending">Pending</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn submit-btn">Create Task</button>
      </form>
    </div>
  );
}

// 4. Task Details Page
function TaskDetails({ tasks, onUpdate }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const task = tasks.find((t) => t.id === Number(id));

  const [header, setHeader] = useState(task ? task.header : '');
  const [description, setDescription] = useState(task ? task.description : '');
  const [priority, setPriority] = useState(task ? task.priority : 'Medium');
  const [category, setCategory] = useState(task ? task.category : 'Academic');
  const [dueDate, setDueDate] = useState(task ? task.dueDate : '');
  const [status, setStatus] = useState(task ? task.status : 'Raised');

  if (!task) {
    return (
      <div className="page">
        <h2>Task Not Found</h2>
        <Link to="/tasks" className="btn view-btn">Back to Tasks</Link>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    onUpdate({ ...task, header, description, priority, category, dueDate, status });
    navigate('/tasks');
  };

  return (
    <div className="page">
      <h2>Task Details (ID: {task.id})</h2>
      <p className="raised-info">Raised On: {task.raisedAt}</p>
      <form className="task-form" onSubmit={handleUpdate}>
        <label>Task Header</label>
        <input type="text" value={header} onChange={(e) => setHeader(e.target.value)} required />

        <label>Task Description</label>
        <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} required />

        <div className="form-row">
          <div>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Academic">Academic</option>
              <option value="Personal">Personal</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          </div>
          <div>
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Raised">Raised</option>
              <option value="Pending">Pending</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="task-actions">
          <button type="submit" className="btn submit-btn">Save Changes</button>
          <Link to="/tasks" className="btn delete-btn">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

// 5. Completed Tasks Page
function CompletedTasks({ tasks, onDelete }) {
  const completed = tasks.filter((t) => t.status === 'Closed');
  return (
    <div className="page">
      <h2>Completed Tasks</h2>
      {completed.length === 0 ? (
        <p className="empty-msg">No completed tasks yet.</p>
      ) : (
        <div className="task-list">
          {completed.map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-top">
                <h3>{task.header}</h3>
                <span className="badge low">Closed</span>
              </div>
              <p className="task-meta">{task.category} • Due: {task.dueDate}</p>
              <div className="task-actions">
                <Link to={`/tasks/${task.id}`} className="btn view-btn">View</Link>
                <button className="btn delete-btn" onClick={() => onDelete(task.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [auth, setAuth] = useState(() => {
    const saved =
      localStorage.getItem('taskAuth') || sessionStorage.getItem('taskAuth');
    return saved
      ? JSON.parse(saved)
      : { isAuthenticated: false, username: '', token: '' };
  });

  const handleLogin = ({ username, token, rememberMe }) => {
    const authData = { isAuthenticated: true, username, token };
    setAuth(authData);
    if (rememberMe) {
      localStorage.setItem('taskAuth', JSON.stringify(authData));
    } else {
      sessionStorage.setItem('taskAuth', JSON.stringify(authData));
    }
  };

  const handleLogout = () => {
    setAuth({ isAuthenticated: false, username: '', token: '' });
    localStorage.removeItem('taskAuth');
    sessionStorage.removeItem('taskAuth');
  };

  const addTask = (newTask) => setTasks([newTask, ...tasks]);
  const updateTask = (updated) =>
    setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
  const completeTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: 'Closed' } : t)));
  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <Router>
      <div className="app-wrapper">
        {auth.isAuthenticated && (
          <nav className="navbar">
            <h1>Task Manager</h1>
            <div className="nav-links">
              <Link to="/">Dashboard</Link>
              <Link to="/tasks">Tasks</Link>
              <Link to="/add-task">Add Task</Link>
              <Link to="/completed">Completed</Link>
            </div>
            <div className="user-controls">
              <span className="user-badge">👤 {auth.username}</span>
              <button className="auth-toggle logged-out" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </nav>
        )}

        <main className="main-content">
          <Routes>
            <Route
              path="/login"
              element={
                auth.isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLogin={handleLogin} />
                )
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute auth={auth}>
                  <Dashboard tasks={tasks} auth={auth} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute auth={auth}>
                  <Tasks tasks={tasks} onComplete={completeTask} onDelete={deleteTask} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-task"
              element={
                <ProtectedRoute auth={auth}>
                  <AddTask onAdd={addTask} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/:id"
              element={
                <ProtectedRoute auth={auth}>
                  <TaskDetails tasks={tasks} onUpdate={updateTask} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/completed"
              element={
                <ProtectedRoute auth={auth}>
                  <CompletedTasks tasks={tasks} onDelete={deleteTask} />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}