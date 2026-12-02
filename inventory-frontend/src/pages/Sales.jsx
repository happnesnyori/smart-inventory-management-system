import { useEffect, useState } from 'react'
import api from '../services/api'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/sales/')
      .then(({ data }) => setSales(data.results ?? data))
      .catch(() => setSales([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <h1 className="page-title" style={{ margin: 0 }}>
          Sales
        </h1>
        <button className="btn">New Sale</button>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4">Loading...</td>
              </tr>
            ) : sales.length === 0 ? (
              <tr>
                <td colSpan="4">No sales found</td>
              </tr>
            ) : (
              sales.map((s) => (
                <tr key={s.id}>
                  <td>{s.reference_number}</td>
                  <td>{s.customer_name || '—'}</td>
                  <td>{new Date(s.sale_date).toLocaleDateString()}</td>
                  <td>${s.total_amount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}