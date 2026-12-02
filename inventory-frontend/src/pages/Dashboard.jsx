import { useEffect, useMemo, useState } from 'react';
import {
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';

import StatCard from '../components/StatCard';
import api from '../services/api';

import '../styles/dashboard.css';

const EMPTY_STATS = {
  products: 0,
  categories: 0,
  stock: 0,
  sales: 0,
  purchases: 0,
  low_stock: 0,
};

const TODAY = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function Dashboard() {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = useMemo(
    () => JSON.parse(localStorage.getItem('user') || '{}'),
    []
  );

  useEffect(() => {
    Promise.allSettled([
      api.get('/dashboard/stats/'),
      api.get('/products/products/'),
      api.get('/sales/'),
    ]).then(([statsRes, productsRes, salesRes]) => {
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data);
      }
      if (productsRes.status === 'fulfilled') {
        const data = productsRes.value.data;
        setProducts(data.results ?? data);
      }
      if (salesRes.status === 'fulfilled') {
        const data = salesRes.value.data;
        setSales(data.results ?? data);
      }
      setLoading(false);
    });
  }, []);

  const lowStock = useMemo(
    () =>
      products
        .filter((p) => p.quantity <= (p.reorder_level || 0))
        .sort((a, b) => a.quantity - b.quantity)
        .slice(0, 5),
    [products]
  );

  const salesByDay = useMemo(() => {
    const buckets = {};
    sales.forEach((s) => {
      const day = new Date(s.sale_date).toLocaleDateString(undefined, {
        weekday: 'short',
      });
      buckets[day] = (buckets[day] || 0) + Number(s.total_amount || 0);
    });
    const entries = Object.entries(buckets).slice(-7);
    const max = Math.max(1, ...entries.map(([, v]) => v));
    return { entries, max };
  }, [sales]);

  const cards = [
    {
      title: 'Total Products',
      value: stats.products,
      description: 'Registered products',
      icon: Package,
      color: '#818cf8',
    },
    {
      title: 'Categories',
      value: stats.categories,
      description: 'Product categories',
      icon: Tags,
      color: '#c084fc',
    },
    {
      title: 'Stock Items',
      value: stats.stock,
      description: 'Available stock',
      icon: Boxes,
      color: '#4ade80',
    },
    {
      title: 'Total Sales',
      value: stats.sales,
      description: 'Recorded sales',
      icon: ShoppingCart,
      color: '#fbbf24',
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="page-heading dashboard-heading">
        <div>
          <h1 className="page-title">
            Welcome back, {user.name || 'Admin'} 👋
          </h1>
          <p>Here is an overview of your business inventory.</p>
        </div>
        <div className="dashboard-date">{TODAY}</div>
      </div>

      {stats.low_stock > 0 && (
        <div className="alert-banner">
          <AlertTriangle size={18} />
          <span>
            <strong>{stats.low_stock}</strong> product(s) are at or below their
            reorder level.
          </span>
        </div>
      )}

      <div className="stats-grid">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={loading ? '—' : card.value}
            description={card.description}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3>Sales Overview</h3>
            <span className="card-subtitle">
              <TrendingUp size={14} /> Last 7 days
            </span>
          </div>

          {salesByDay.entries.length === 0 ? (
            <div className="chart-placeholder">
              <div className="chart-message">
                <ShoppingCart size={32} />
                <p>No sales recorded yet</p>
              </div>
            </div>
          ) : (
            <div className="bar-chart">
              {salesByDay.entries.map(([day, value]) => (
                <div className="bar-column" key={day}>
                  <div
                    className="bar"
                    style={{
                      height: `${Math.max(6, (value / salesByDay.max) * 100)}%`,
                    }}
                    title={`$${value.toFixed(2)}`}
                  />
                  <span className="bar-label">{day}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Sales</h3>
          </div>
          {sales.length === 0 ? (
            <p className="empty-text">No sales yet.</p>
          ) : (
            <ul className="recent-list">
              {sales.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <div className="recent-main">
                    <span className="recent-title">
                      {s.reference_number}
                    </span>
                    <span className="recent-meta">
                      {s.customer_name || 'Walk-in'}
                    </span>
                  </div>
                  <span className="recent-amount">${s.total_amount}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <h3>Low Stock Alerts</h3>
        </div>
        {lowStock.length === 0 ? (
          <p className="empty-text">All products are above reorder level.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Available</th>
                <th>Reorder Level</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.quantity}</td>
                  <td>{p.reorder_level}</td>
                  <td>
                    <span
                      className={`badge ${
                        p.quantity === 0 ? 'badge-danger' : 'badge-warning'
                      }`}
                    >
                      {p.quantity === 0 ? 'Out of stock' : 'Low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}