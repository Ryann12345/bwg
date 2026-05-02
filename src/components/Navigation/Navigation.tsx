import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.scss';

interface NavigationProps {
  onModeSwitch?: () => void;
  isAdminMode?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  isAdminMode = false,
}) => {
  const location = useLocation();
  const currentTime = new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const currentDate = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <header className="navigation">
      <div className="navigation__left">
        <Link to="/" className="navigation__logo">
          <span className="navigation__logo-icon">🏛️</span>
          <span className="navigation__logo-text">
            博物馆<span className="navigation__logo-highlight">客流引导系统</span>
          </span>
        </Link>
        
        <nav className="navigation__links">
          <Link 
            to="/" 
            className={`navigation__link ${(location.pathname === '/' || location.pathname === '/visitor') ? 'navigation__link--active' : ''}`}
          >
            <span className="navigation__link-icon">📍</span>
            游客导览
          </Link>
          <Link 
            to="/admin" 
            className={`navigation__link ${location.pathname === '/admin' ? 'navigation__link--active' : ''}`}
          >
            <span className="navigation__link-icon">⚙️</span>
            管理后台
          </Link>
        </nav>
      </div>
      
      <div className="navigation__right">
        <div className="navigation__time">
          <span className="navigation__date">{currentDate}</span>
          <span className="navigation__clock text-number">{currentTime}</span>
        </div>
        
        <div className={`navigation__mode ${isAdminMode ? 'navigation__mode--admin' : ''}`}>
          <span className="navigation__mode-badge">
            {isAdminMode ? '🔒 管理模式' : '👤 游客模式'}
          </span>
        </div>
      </div>
    </header>
  );
};
