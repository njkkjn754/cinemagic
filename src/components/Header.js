import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../utils/authUtils';
import './Header.css';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    window.location.reload();
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo"><Link to="/">CineMagic</Link></div>
        <nav className={`nav ${isMobile ? 'mobile-hidden' : ''}`}>
          <Link to="/">Главная</Link>
          <Link to="/about">Про нас</Link>
          {isLoggedIn && <Link to="/my-tickets">Мои билеты</Link>}
          {isAdmin && <Link to="/admin">Админ панель</Link>}
          {isLoggedIn ? (
            <button className="btn btn-primary1 logout-btn" onClick={handleLogout}>Выйти</button>
          ) : (
            <Link to="/login" className="btn btn-primary2">Войти</Link>
          )}
        </nav>
        {isMobile && (
          <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
            <div className={`hamburger ${isMobileMenuOpen ? 'active' : ''}`}>
              <span></span><span></span><span></span>
            </div>
          </button>
        )}
      </div>
      {isMobile && isMobileMenuOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu-content">
            <Link to="/" className="mobile-menu-link">Главная</Link>
            <Link to="/about" className="mobile-menu-link">Про нас</Link>
            {isLoggedIn && <Link to="/my-tickets" className="mobile-menu-link">Мои билеты</Link>}
            {isAdmin && <Link to="/admin" className="mobile-menu-link">Админ панель</Link>}
            {isLoggedIn ? (
              <button className="btn btn-primary mobile-logout-btn" onClick={handleLogout}>Выйти</button>
            ) : (
              <Link to="/login" className="btn btn-primary mobile-login-btn">Войти</Link>
            )}
          </div>
          <div className="mobile-menu-overlay" onClick={() => setIsMobileMenuOpen(false)}></div>
        </div>
      )}
    </header>
  );
};

export default Header;