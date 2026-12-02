import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Boxes,
  Package,
  BarChart3,
  Truck,
} from 'lucide-react';

import api from '../services/api';
import '../styles/auth.css';

const YEAR = new Date().getFullYear();

const features = [
  { icon: Package, text: 'Track products, categories and SKUs in one place' },
  { icon: Boxes, text: 'Monitor stock levels and get low-stock alerts' },
  { icon: Truck, text: 'Manage suppliers, purchases and sales' },
  { icon: BarChart3, text: 'Generate clear inventory reports' },
];

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login/', form);

      if (!data.token) {
        throw new Error('Authentication token was not returned.');
      }

      localStorage.setItem('token', data.token);

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-brand">
          <div className="brand-logo">
            <span className="brand-mark">
              <Boxes size={22} />
            </span>
            StockFlow
          </div>

          <div>
            <h2>Inventory made simple for small businesses.</h2>
            <p className="brand-desc">
              Everything you need to run your stock, suppliers and sales
              from a single dashboard.
            </p>

            <ul className="auth-features">
              {features.map(({ icon: Icon, text }) => (
                <li key={text}>
                  <span className="feat-icon">
                    <Icon size={18} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="brand-footer">
            © {YEAR} StockFlow. All rights reserved.
          </div>
        </aside>

        <section className="auth-panel">
          <div className="auth-card">
            <div className="auth-logo">
              <h2>StockFlow</h2>
              <p>Inventory Management System</p>
            </div>

            <h1>Welcome Back!</h1>

            <p className="auth-subtitle">
              Sign in to manage your business inventory.
            </p>

            {error && <div className="auth-error">{error}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="field">
                <label>Email Address</label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={update}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label>Password</label>

                <div className="auth-input-wrapper">
                  <Lock size={18} />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={update}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                className="btn auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="auth-switch">
              Don&apos;t have an account?
              {' '}
              <Link to="/register">Create Account</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}