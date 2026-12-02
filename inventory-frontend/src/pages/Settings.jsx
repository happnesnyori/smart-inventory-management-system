import { useState } from 'react'

export default function Settings() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
  })

  const update = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const updated = { ...user, ...form }
    localStorage.setItem('user', JSON.stringify(updated))
    alert('Settings saved')
  }

  return (
    <div>
      <h1 className="page-title">Settings</h1>
      <div className="card" style={{ maxWidth: 480 }}>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input
              className="input"
              type="text"
              name="name"
              value={form.name}
              onChange={update}
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              className="input"
              type="email"
              name="email"
              value={form.email}
              onChange={update}
            />
          </div>
          <button className="btn" type="submit">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  )
}