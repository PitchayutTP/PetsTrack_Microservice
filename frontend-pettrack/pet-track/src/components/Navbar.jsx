import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, PawPrint, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    setMenuOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link to={user ? '/' : '/login'} className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><PawPrint size={21} strokeWidth={2.5} /></span>
          <span>pets<span className="brand-accent">track</span></span>
        </Link>

        {user && (
          <nav className={`main-nav${menuOpen ? ' main-nav-open' : ''}`} aria-label="เมนูหลัก">
            <NavLink to="/" end className={navClass} onClick={() => setMenuOpen(false)}><LayoutDashboard size={17} /> ภาพรวม</NavLink>
            <NavLink to="/mypets" className={navClass} onClick={() => setMenuOpen(false)}><Heart size={17} /> สัตว์เลี้ยงของฉัน</NavLink>
          </nav>
        )}

        <div className="nav-actions">
          {user ? (
            <>
              <Link className="user-chip" to="/profile" title="โปรไฟล์"><span className="user-avatar">{(user.name || user.email || 'P').slice(0, 1).toUpperCase()}</span><span className="user-email">{user.name || user.email}</span><UserRound size={16} /></Link>
              <button className="button button-quiet nav-logout" onClick={signOut}><LogOut size={16} /> ออกจากระบบ</button>
              <button className="icon-button mobile-menu-toggle" aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
            </>
          ) : (
            <><Link className="button button-quiet" to="/login">เข้าสู่ระบบ</Link><Link className="button button-primary" to="/signup">สร้างบัญชี</Link></>
          )}
        </div>
      </div>
    </header>
  );
}
