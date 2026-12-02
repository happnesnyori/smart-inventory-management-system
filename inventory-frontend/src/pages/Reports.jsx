import { useEffect, useState } from 'react'
import api from '../services/api'
import '../styles/dashboard.css'

export default function Reports() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard/stats/')
      .then(({ data }) => setReport(data))
      .catch(() => setReport(null))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="page-title">Reports</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="stats-grid">
          <div className="card">
            <p className="stat-label">Total Sales</p>
            <p className="stat-value">{report?.sales ?? 0}</p>
          </div>
          <div className="card">
            <p className="stat-label">Total Purchases</p>
            <p className="stat-value">{report?.purchases ?? 0}</p>
          </div>
          <div className="card">
            <p className="stat-label">Low Stock Items</p>
            <p className="stat-value">{report?.low_stock ?? 0}</p>
          </div>
        </div>
      )}
      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Monthly Performance</h3>
        <div className="chart-placeholder">Report chart goes here</div>
      </div>
    </div>
  )
}