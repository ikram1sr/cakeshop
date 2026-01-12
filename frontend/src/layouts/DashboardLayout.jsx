import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import './DashboardLyout.css';
import axios from "axios";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    const token = localStorage.getItem("token");

    axios.post("http://localhost:5000/api/logout", {}, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  .then(() => {
    localStorage.removeItem("token");
    navigate('/'); 
  })
  .catch(() => {
    localStorage.removeItem("token");
    navigate('/');
  });
    
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="navbar dashboard-navbar">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          {/* Logo + Texte */}
          <div className="d-flex align-items-center">
            <img
              src="/design cake.png"
              alt="Logo"
              className="navbar-logo"
            />
            <h3 className="navbar-brand"><strong>CakeShop</strong></h3>
          </div>

          {/* Bouton menu mobile */}
          <button 
            className="menu-toggle-btn"
            onClick={toggleMenu}
          >
            ☰ Admin
          </button>
        </div>
      </nav>

      <div className="dashboard-content-wrapper">
        {/* Overlay pour mobile */}
        {isMenuOpen && (
          <div 
            className="sidebar-overlay"
            onClick={() => setIsMenuOpen(false)}
          ></div>
        )}

        {/* Sidebar vertical */}
        <div className={`sidebar ${isMenuOpen ? 'sidebar-open' : ''}`}>
          <div className="sidebar-header">
            <h4>Menu Administration</h4>
          </div>
          
          <div className="sidebar-menu">
            <Link 
              className={`sidebar-link ${isActiveLink('/admin/dashboard') ? 'active' : ''}`} 
              to="/admin/dashboard"
              onClick={() => setIsMenuOpen(false)}
            >
              Gestion des produits
            </Link>
           
            <Link 
              className={`sidebar-link ${isActiveLink('/admin/orders') ? 'active' : ''}`} 
              to="/admin/orders"
              onClick={() => setIsMenuOpen(false)}
            >
              Commandes clients
            </Link>
            
            <div className="sidebar-divider"></div>
            
            <button 
              className="sidebar-link logout-btn"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
          </div>
        </div>

        {/* Contenu principal */}
        <main className="dashboard-main">
          <div className="main-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}