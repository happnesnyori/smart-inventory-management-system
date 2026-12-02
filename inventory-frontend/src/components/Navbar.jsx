import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'

export default function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-title">Inventory Management</div>
      <div className="navbar-user">
        <span className="user-name">{user.name || 'Admin'}</span>
        <button className="btn btn-secondary" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  )
}