import { Outlet, Link } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import './layout.css'

export default function Layout() {
  return (
    <div>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg" style={{ backgroundColor: "white" }}>
        <div className="container-fluid d-flex justify-content-between align-items-center">
          {/* Logo + Texte */}
          <div className="d-flex align-items-center">
            <img
              src="/design cake.png"
              alt="Logo"
              style={{ width: "55px", height: "55px", objectFit: "contain", marginRight: "10px" }}
            />
            <h3 className="mb-0 mt-1" style={{ color: "#d60b52" , fontStyle: "italic", fontFamily: "Times New Roman, serif" }}> <strong>CakeShop</strong></h3>
          </div>

          {/* Liens */}
          <div className="d-flex">
            <Link 
              className="nav-link mx-3" 
              to="/" 
              style={{ color: "#d60b52", fontSize: "18px", fontWeight: "500" }}
            >
              Accueil
            </Link>
            <Link 
              className="nav-link mx-3" 
              to="/order" 
              style={{ color: "#d60b52", fontSize: "18px", fontWeight: "500" }}
            >
              Commander
            </Link>
            <Link 
              className="nav-link mx-3" 
              to="/login" 
              style={{ color: "#d60b52", fontSize: "18px", fontWeight: "500" }}
            >
              Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* Contenu des pages */}
      <main className=" m-0 p-0">
        <Outlet />
      </main>

      <footer className="custom-footer">
        <div className="footer-container">
          <div className="footer-content">
            {/* Colonne de gauche - Logo et description */}
            <div className="footer-left">
              <div className="footer-logo">
                <img
                  src="/design cake.png"
                  alt="Logo CakeShop"
                  className="footer-logo-img"
                />
                <h3 className="footer-brand"><strong>CakeShop</strong></h3>
              </div>
              <p className="footer-description">
                Des gâteaux faits avec amour, rien que pour vous. 
                Découvrez nos délicieuses créations pâtissières.
              </p>
              <div className="social-icons">
                <a href="https://www.facebook.com/profile.php?id=100083981576124" className="social-link">
                  <img src="/facebook.png" alt="Facebook" className="social-icon" />
                </a>
                <a href="#" className="social-link">
                  <img src="/instagram.png" alt="Instagram" className="social-icon" />
                </a>
                <a href="#" className="social-link">
                  <img src="/tictok.png" alt="TikTok" className="social-icon" />
                </a>
              </div>
            </div>

            {/* Colonne de droite - Contact */}
            <div className="footer-right">
              <h4 className="footer-title">Contactez-nous</h4>
              <div className="contact-info">
                <div className="contact-item">
                  <span className="contact-icon">📍</span>
                  <span>123 Rue des Délices, Alger</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>+213 555 123 456</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <span>contact@cakeshop.dz</span>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="footer-bottom">
            <p>&copy; 2025 CakeShop - Tous droits réservés</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
