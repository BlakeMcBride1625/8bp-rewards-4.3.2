import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Home, UserPlus, UserMinus, Mail, Trophy, HelpCircle, LogIn, LogOut, User, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDiscordAvatarUrl } from '../utils/avatarUtils';
import AnimatedBackground from './AnimatedBackground';
import Footer from './Footer';
import SocialSidebar from './SocialSidebar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, role, login, logout } = useAuth();

  const avatarUrl = getDiscordAvatarUrl(user?.id, user?.avatar || null);

  const navigation: Array<{
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
  }> = [
    { name: 'Home', href: '/home', icon: Home },
    { name: 'Register', href: '/register', icon: UserPlus },
    { name: 'Deregister', href: '/deregister', icon: UserMinus },
    { name: 'Contact', href: '/contact', icon: Mail },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'FAQ', href: '/faq', icon: HelpCircle },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <SocialSidebar />
      
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-primary/70 backdrop-blur-xl border-b border-border shadow-lg shadow-black/10 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {!isAuthenticated && (
            <div className="relative flex items-center justify-between h-16">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/home" className="flex items-center space-x-3 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white/5 rounded-xl blur-lg group-hover:blur-xl transition-all duration-300" />
                    <img 
                      src="/8bp-rewards/assets/logos/8ballpool-logo.png" 
                      alt="8BP Rewards Logo" 
                      className="relative w-9 h-9 rounded-xl object-cover shadow-md transform group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="text-xl font-bold text-content-primary">
                    Rewards
                  </span>
                </Link>
              </div>

              <div className="hidden lg:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2 space-x-1 p-1 bg-surface-secondary/50 backdrop-blur-md rounded-full border border-border">
                {navigation.map((item) => {
                  if (item.adminOnly && !isAdmin) return null;
                  
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`relative flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                        active
                          ? 'text-content-primary'
                          : 'text-content-tertiary hover:text-content-primary hover:bg-surface-hover/50'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="navbar-indicator"
                          className="absolute inset-0 bg-surface-elevated rounded-full shadow-glow-sm"
                          initial={false}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center space-x-2">
                        <Icon className={`w-4 h-4 ${active ? 'text-content-primary' : ''}`} />
                        <span>{item.name}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center space-x-4">
                <button
                  onClick={login}
                  className="btn-primary flex items-center space-x-2 px-5 py-2.5 rounded-full transition-all duration-200"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
              </div>

              <div className="lg:hidden flex items-center">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-xl text-content-secondary hover:bg-surface-hover transition-colors"
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          )}

          {isAuthenticated && (
            <div className="relative flex items-center justify-between h-16">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/home" className="flex items-center space-x-3 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white/5 rounded-xl blur-lg group-hover:blur-xl transition-all duration-300" />
                    <img 
                      src="/8bp-rewards/assets/logos/8ballpool-logo.png" 
                      alt="8BP Rewards Logo" 
                      className="relative w-9 h-9 rounded-xl object-cover shadow-md transform group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="text-xl font-bold text-content-primary">
                    Rewards
                  </span>
                </Link>
              </div>

              <div className="hidden lg:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2 space-x-1 p-1 bg-surface-secondary/50 backdrop-blur-md rounded-full border border-border">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`relative flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                        active
                          ? 'text-content-primary'
                          : 'text-content-tertiary hover:text-content-primary hover:bg-surface-hover/50'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="navbar-indicator-auth"
                          className="absolute inset-0 bg-surface-elevated rounded-full shadow-glow-sm"
                          initial={false}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center space-x-2">
                        <Icon className={`w-4 h-4 ${active ? 'text-content-primary' : ''}`} />
                        <span>{item.name}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center space-x-4">
                <div className="flex items-center space-x-3 pl-4 border-l border-border">
                  {isAdmin && (
                    <Link
                      to="/dashboard-selection"
                      className="p-2 rounded-full text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
                      title="Admin Dashboard"
                    >
                      <Shield className="w-5 h-5" />
                    </Link>
                  )}
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right hidden xl:block">
                      <p className="text-sm font-semibold text-content-primary">{user?.username}</p>
                      <p className="text-xs text-content-tertiary">{role}</p>
                    </div>
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={user?.username || 'User'}
                        className="h-9 w-9 rounded-full object-cover shadow-glow-sm border-2 border-surface-elevated"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-surface-elevated flex items-center justify-center text-content-primary shadow-glow-sm border border-border">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  <button
                    onClick={logout}
                    className="p-2 rounded-full text-content-tertiary hover:text-status-error hover:bg-status-error/10 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="lg:hidden flex items-center space-x-4">
                {isAuthenticated && (
                  avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user?.username || 'User'}
                      className="h-8 w-8 rounded-full object-cover border-2 border-surface-elevated"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-surface-elevated flex items-center justify-center text-content-primary border border-border">
                      <User className="w-4 h-4" />
                    </div>
                  )
                )}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-xl text-content-secondary hover:bg-surface-hover transition-colors"
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-surface-primary/95 backdrop-blur-xl border-t border-border shadow-xl"
          >
            <div className="px-4 py-4 space-y-2">
              {navigation.map((item) => {
                if (item.adminOnly && !isAdmin) return null;
                
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-surface-elevated text-content-primary shadow-glow-sm'
                        : 'text-content-tertiary hover:bg-surface-hover'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-content-primary' : ''}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
              
              {isAdmin && (
                <Link
                  to="/dashboard-selection"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-content-secondary hover:bg-surface-hover transition-all duration-200"
                >
                  <Shield className="w-5 h-5" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              
              <div className="pt-4 mt-4 border-t border-border">
                {isAuthenticated ? (
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-status-error hover:bg-status-error/10 transition-all duration-200"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      login();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold btn-primary"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Login with Discord</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </nav>

      <main className="relative z-10 pt-20 pb-8">
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
