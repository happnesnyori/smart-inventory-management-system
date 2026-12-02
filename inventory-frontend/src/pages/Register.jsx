
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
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

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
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

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/register/', form);
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.message ||
        (typeof data === 'object'
          ? Object.values(data).flat().join(' ')
          : null) ||
        'Registration failed. Please try again.'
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

            <h1>Create Account</h1>

            <p className="auth-subtitle">
              Start managing your business inventory.
            </p>

            {error && <div className="auth-error">{error}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="field">
                <label>Full Name</label>

                <div className="auth-input-wrapper">
                  <User size={18} />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={update}
                    required
                  />
                </div>
              </div>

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
                    placeholder="Create a password"
                    value={form.password}
                    onChange={update}
                    minLength={8}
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
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="auth-switch">
              Already have an account?
              {' '}
              <Link to="/login">Sign In</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
