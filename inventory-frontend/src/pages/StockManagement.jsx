import { useEffect, useState } from 'react'
import api from '../services/api'

export default function StockManagement() {
  const [stock, setStock] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/products/products/')
      .then(({ data }) => setStock(data.results ?? data))
      .catch(() => setStock([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="page-title">Stock Management</h1>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Available</th>
              <th>Reorder Level</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4">Loading...</td>
              </tr>
            ) : stock.length === 0 ? (
              <tr>
                <td colSpan="4">No stock records</td>
              </tr>
            ) : (
              stock.map((s) => {
                const low = s.quantity <= (s.reorder_level || 0)
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.quantity}</td>
                    <td>{s.reorder_level ?? '—'}</td>
                    <td>
                      <span
                        className={`badge ${low ? 'badge-danger' : 'badge-success'}`}
                      >
                        {low ? 'Low' : 'In Stock'}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}