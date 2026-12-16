import React, { useState, useRef } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Bed, Utensils, Calendar, Image, Settings,
  LogOut, User, Menu, BookOpen, MessageSquare, Database,
  Video, Sliders, Flag, Bell, Mail, Share2, Wrench, Layers,
  Building, Lock, ChevronDown, Shield, CheckCircle, MapPin, Search
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { apiRequest, clearAdminAuthentication } from '../services/apiClient';
import './admin.css';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUserPanelOpen, setIsUserPanelOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const {
    unreadMessagesCount = 0, pendingBookingsCount = 0, notification, notify,
    companyDetails, adminUser, saveAllSettings
  } = useHotel();


  const totalNotifications = unreadMessagesCount + pendingBookingsCount;
  const [expandedGroups, setExpandedGroups] = useState(() =>
    location.state?.collapseMenuGroups ? [] : ['Core Information']
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [adminAvatar, setAdminAvatar] = useState(() => localStorage.getItem('adminAvatar') || null);
  const avatarInputRef = useRef(null);

  // Handle dynamic resize
  React.useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      setIsMobileOpen(false);
      setIsMinimized(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev =>
      prev.includes(groupName)
        ? prev.filter(g => g !== groupName)
        : [...prev, groupName]
    );
  };

  const menuGroups = [
    { type: 'item', name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { type: 'item', name: 'Home Section', icon: Building, path: '/admin/home-section' },
    {
      type: 'group',
      name: 'Core Information',
      icon: Database,
      items: [
        { name: 'Room', icon: Bed, path: '/admin/rooms' },
        { name: 'Restaurant', icon: Utensils, path: '/admin/dining' },
        { name: 'Booking', icon: BookOpen, path: '/admin/bookings', badge: pendingBookingsCount },
      ]
    },
    { type: 'item', name: 'Events', icon: Calendar, path: '/admin/events' },
    {
      type: 'group',
      name: 'Media',
      icon: Image,
      items: [
        { name: 'Gallery', icon: Image, path: '/admin/gallery' },
        { name: 'Videos', icon: Video, path: '/admin/videos' },
        { name: 'Slider', icon: Sliders, path: '/admin/slider' },
        { name: 'Banner', icon: Flag, path: '/admin/banner' },
      ]
    },
    {
      type: 'group',
      name: 'Communication',
      icon: MessageSquare,
      items: [
        { name: 'Notice', icon: Bell, path: '/admin/notice' },
        { name: 'Contact Us', icon: Mail, path: '/admin/messages', badge: unreadMessagesCount },
        { name: 'Reply Templates', icon: Mail, path: '/admin/communication/reply-templates' },
      ]
    },
    { type: 'item', name: 'Social Media', icon: Share2, path: '/admin/social' },
    {
      type: 'group',
      name: 'Setup',
      icon: Wrench,
      items: [
        { name: 'Header Details', icon: LayoutDashboard, path: '/admin/setup/header' },
        { name: 'Menu Configuration', icon: Layers, path: '/admin/setup/menu' },
        { name: 'Footer Details', icon: Settings, path: '/admin/footer' },
        { name: 'Location Details', icon: MapPin, path: '/admin/setup/location' },
        { name: 'Email Setup', icon: Mail, path: '/admin/setup/email' },
        { name: 'Site Settings', icon: Sliders, path: '/admin/settings' },
      ]
    },
    {
      type: 'group',
      name: 'System Configuration',
      icon: Shield,
      items: [
        { name: 'Company Details', icon: Building, path: '/admin/system/company' },
        { name: 'Security', icon: Lock, path: '/admin/system/security' },
      ]
    },
  ];

  const filteredMenu = menuGroups.filter(group => {
    if (searchTerm === '') return true;
    if (group.name.toLowerCase().includes(searchTerm.toLowerCase())) return true;
    if (group.type === 'group') {
      return group.items.some(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return false;
  });

  const sidebarWidth = isMinimized ? '80px' : '250px';

  return (
    <div className="admin-root" style={styles.container}>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setIsMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1999,
            display: isMobile ? 'block' : 'none'
          }}
        />
      )}

      {/* Sidebar */}
      <aside className="admin-sidebar" style={{
        ...styles.sidebar,
        width: sidebarWidth,
        transform: isMobile ? (isMobileOpen ? 'translateX(0)' : 'translateX(-100%)') : 'translateX(0)',
        visibility: isMobile ? (isMobileOpen ? 'visible' : 'hidden') : 'visible'
      }}>
        <Link
          to="/admin"
          className="admin-sidebar__brand"
          style={styles.sidebarHeader}
          aria-label="Go to admin dashboard"
          title="Admin Dashboard"
        >
          <img
            src={isMinimized ? '/assets/company_logo_small.png' : '/assets/company_logo.png'}
            alt="Suhani software company logo"
            className="admin-sidebar__brand-logo"
            style={{
              ...styles.sidebarLogo,
              width: isMinimized ? '36px' : '90%',
              maxHeight: isMinimized ? '36px' : '52px'
            }}
          />
        </Link>

        <div style={styles.sidebarNavScroll}>
          {!isMinimized && (
            <div className="admin-sidebar-search-wrap">
              <Search size={16} className="admin-sidebar-search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder="Quick search..."
                className="admin-sidebar-search"
                aria-label="Search admin menu"
                value={searchTerm}
                onChange={(event) => {
                  const search = event.target.value;
                  setSearchTerm(search);
                  if (!search) return;

                  const groupsToExpand = menuGroups
                    .filter(group =>
                      group.type === 'group' &&
                      group.items.some(item => item.name.toLowerCase().includes(search.toLowerCase()))
                    )
                    .map(group => group.name);

                  if (groupsToExpand.length > 0) {
                    setExpandedGroups(prev => {
                      const expanded = [...new Set([...prev, ...groupsToExpand])];
                      return expanded.length === prev.length ? prev : expanded;
                    });
                  }
                }}
              />
            </div>
          )}
          <nav style={{ ...styles.nav, alignItems: isMinimized ? 'center' : 'stretch' }}>
            {filteredMenu.map((group, index) => {
              if (group.type === 'item') {
                const isActive = location.pathname === group.path;
                return (
                  <Link
                    key={index}
                    to={group.path}
                    className={`admin-nav-item${isActive ? ' is-active' : ''}`}
                    style={{
                      ...styles.navItem,
                      backgroundColor: 'transparent',
                      color: isActive ? '#bc9c22' : 'rgba(244,235,208,0.65)',
                      borderLeft: isActive ? '3.5px solid #bc9c22' : '3.5px solid transparent',
                    }}
                  >
                    <div style={styles.iconWrapper}>
                      <group.icon size={18} color={isActive ? '#bc9c22' : 'currentColor'} strokeWidth={isActive ? 2 : 1.5} />
                    </div>
                    {!isMinimized && <span style={{ fontWeight: isActive ? '600' : '400' }}>{group.name}</span>}
                  </Link>
                );
              }

              const isExpanded = expandedGroups.includes(group.name);
              const hasActiveChild = group.items.some(item => location.pathname === item.path);

              return (
                <div key={index} style={styles.groupWrapper}>
                  <button
                    onClick={() => toggleGroup(group.name)}
                    aria-expanded={isExpanded}
                    className={`admin-nav-item admin-nav-group${hasActiveChild ? ' is-active' : ''}`}
                    style={{
                      ...styles.navItem,
                      width: '100%',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      color: hasActiveChild ? '#bc9c22' : 'rgba(244,235,208,0.65)',
                      backgroundColor: 'transparent',
                      borderLeft: hasActiveChild ? '3.5px solid #bc9c22' : '3.5px solid transparent',
                    }}
                  >
                    <div style={styles.iconWrapper}>
                      <group.icon size={18} color={hasActiveChild ? '#bc9c22' : 'currentColor'} strokeWidth={hasActiveChild ? 2 : 1.5} />
                    </div>
                    {!isMinimized && (
                      <>
                        <span style={{ fontWeight: hasActiveChild ? '600' : '400', flex: 1, textAlign: 'left' }}>{group.name}</span>
                        <div style={{ opacity: 0.7 }}>
                          <ChevronDown size={16} color={hasActiveChild ? '#bc9c22' : 'currentColor'} />
                        </div>
                      </>
                    )}
                  </button>

                  {isExpanded && !isMinimized && (
                    <div style={styles.subItems}>
                      {group.items.map((item, subIndex) => {
                        const isActive = location.pathname === item.path;
                        const showBadge = item.badge && item.badge > 0;
                        return (
                          <Link
                            key={subIndex}
                            to={item.path}
                            className={`admin-subnav-item${isActive ? ' is-active' : ''}`}
                            style={{
                              ...styles.subNavItem,
                              backgroundColor: isActive ? 'rgba(188,156,34,0.08)' : 'transparent',
                              color: isActive ? '#bc9c22' : 'rgba(244,235,208,0.45)',
                              fontWeight: isActive ? '600' : '400',
                            }}
                          >
                            <span style={{ flex: 1 }}>{item.name}</span>
                            {showBadge && (
                              <span style={styles.badge}>{item.badge}</span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>


      </aside>

      {/* Main Container - The master wrapper for content and top bar */}
      <div className="admin-shell-main" style={{
        ...styles.mainWrapper,
        marginLeft: isMobile ? 0 : sidebarWidth,
        width: isMobile ? '100%' : `calc(100% - ${sidebarWidth})`,
      }}>
        <header className="admin-topbar" style={styles.topBar}>
          <div className="admin-topbar-left" style={styles.topBarLeft}>
            <button
              type="button"
              aria-label={isMobile
                ? (isMobileOpen ? 'Close sidebar' : 'Open sidebar')
                : (isMinimized ? 'Expand sidebar' : 'Collapse sidebar')}
              aria-expanded={isMobile ? isMobileOpen : !isMinimized}
              onClick={() => {
                if (isMobile) {
                  setIsMobileOpen(!isMobileOpen);
                } else {
                  setIsMinimized(!isMinimized);
                }
              }}
              style={styles.menuBtn}
            >
              <Menu size={24} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ height: '24px', width: '1px', backgroundColor: 'rgba(244,235,208,0.2)', margin: '0 0.5rem' }}></div>
              <span className="admin-property-name" style={{
                color: '#bc9c22',
                fontWeight: '800',
                fontSize: '1rem',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                fontFamily: 'var(--font-heading)'
              }}>
                {companyDetails.name}
              </span>
            </div>
          </div>

          <div className="admin-topbar-right" style={styles.topBarRight}>
            {/* Cloud Sync Button */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => {
                  notify('Starting global synchronization...', 'toast');
                  saveAllSettings();
                }}
                style={{
                  ...styles.notifBtn,
                  backgroundColor: 'rgba(188,156,34,0.1)',
                  marginRight: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  width: 'auto',
                  padding: '0 12px',
                  borderRadius: '20px'
                }}
                title="Sync all changes to Cloud"
              >
                <Database size={18} color="#bc9c22" />
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#bc9c22' }}>SYNC</span>
              </button>
            </div>

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                style={styles.notifBtn}
              >
                <Bell size={20} color={totalNotifications > 0 ? "#bc9c22" : "#f4ebd0"} />
                {totalNotifications > 0 && (
                  <span style={styles.notifBadge}>{totalNotifications}</span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotifOpen && (
                <div style={styles.notifDropdown}>
                  <div style={styles.notifHeader}>
                    <h4 style={styles.notifTitle}>Notifications</h4>
                    {totalNotifications > 0 && <span style={styles.notifCount}>{totalNotifications} New</span>}
                  </div>
                  <div style={styles.notifList}>
                    {pendingBookingsCount > 0 && (
                      <Link to="/admin/bookings" onClick={() => setIsNotifOpen(false)} style={styles.notifItem}>
                        <div style={{...styles.notifIcon, backgroundColor: '#F59E0B20', color: '#F59E0B'}}>
                          <Calendar size={16} />
                        </div>
                        <div>
                          <div style={styles.notifText}><strong>{pendingBookingsCount}</strong> pending bookings</div>
                          <div style={styles.notifTime}>Require confirmation</div>
                        </div>
                      </Link>
                    )}
                    {unreadMessagesCount > 0 && (
                      <Link to="/admin/messages" onClick={() => setIsNotifOpen(false)} style={styles.notifItem}>
                        <div style={{...styles.notifIcon, backgroundColor: '#3B82F620', color: '#3B82F6'}}>
                          <Mail size={16} />
                        </div>
                        <div>
                          <div style={styles.notifText}><strong>{unreadMessagesCount}</strong> unread messages</div>
                          <div style={styles.notifTime}>New guest inquiries</div>
                        </div>
                      </Link>
                    )}
                    {totalNotifications === 0 && (
                      <div style={styles.notifEmpty}>
                        <CheckCircle size={32} color="rgba(188,156,34,0.3)" />
                        <p>All caught up!</p>
                      </div>
                    )}
                  </div>
                  <div style={styles.notifFooter}>
                    <Link to="/admin/dashboard" onClick={() => setIsNotifOpen(false)} style={styles.viewAllNotif}>
                      View Dashboard Overview
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div
              className="admin-user-trigger"
              style={{ ...styles.userProfile, cursor: 'pointer' }}
              onClick={() => setIsUserPanelOpen(true)}
              title="User Options"
            >
              <span style={{ color: '#f4ebd0', fontWeight: '600', fontSize: '0.9rem' }}>{adminUser.name.split(' ')[0]}</span>
              <div style={{ ...styles.avatar, overflow: 'hidden', padding: 0 }}>
                {adminUser.avatar
                  ? <img src={adminUser.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : <User size={20} />}
              </div>
            </div>
          </div>
        </header>

        {/* Right User Panel (Drawer) */}
        {isUserPanelOpen && (
          <>
            <div
              onClick={() => setIsUserPanelOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(4px)',
                zIndex: 3000,
              }}
            />
            <div className="admin-user-drawer" style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: '250px',
              backgroundColor: '#2c1f05',
              borderLeft: '1px solid rgba(188,156,34,0.15)',
              boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
              zIndex: 3001,
              display: 'flex',
              flexDirection: 'column',
              animation: 'slideInRight 0.3s ease-out',
            }}>
              <div style={{
                padding: '2.5rem 1.5rem',
                borderBottom: '1px solid rgba(188,156,34,0.1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.2rem'
              }}>
                {/* Hidden file input for avatar upload */}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const img = new Image();
                      img.src = reader.result;
                      img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const size = Math.min(img.width, img.height);
                        canvas.width = 200; canvas.height = 200;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img,
                          (img.width - size) / 2, (img.height - size) / 2,
                          size, size, 0, 0, 200, 200
                        );
                        const compressed = canvas.toDataURL('image/jpeg', 0.8);
                        setAdminAvatar(compressed);
                        localStorage.setItem('adminAvatar', compressed);
                      };
                    };
                    reader.readAsDataURL(file);
                  }}
                />

                {/* Clickable avatar circle */}
                <div
                  onClick={(e) => { e.stopPropagation(); avatarInputRef.current?.click(); }}
                  title="Click to upload photo"
                  style={{
                    position: 'relative',
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    border: '2px solid rgba(188,156,34,0.4)',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    backgroundColor: 'rgba(188,156,34,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#bc9c22',
                  }}
                  onMouseOver={e => e.currentTarget.querySelector('.avatar-overlay').style.opacity = '1'}
                  onMouseOut={e => e.currentTarget.querySelector('.avatar-overlay').style.opacity = '0'}
                >
                  {adminAvatar
                    ? <img src={adminAvatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <User size={45} strokeWidth={1.5} />}
                  <div className="avatar-overlay" style={{
                    position: 'absolute', inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.55)',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    opacity: 0, transition: 'opacity 0.25s',
                    fontSize: '0.6rem', fontWeight: '700',
                    color: '#bc9c22', letterSpacing: '0.5px',
                    gap: '4px'
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>📷</span>
                    <span>UPLOAD</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ color: '#bc9c22', margin: 0, fontSize: '1.1rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>{adminUser.name}</h3>
                  <p style={{ color: 'rgba(244,235,208,0.5)', fontSize: '0.8rem', marginTop: '0.4rem' }}>{adminUser.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <Link
                  to="/admin/system/company"
                  onClick={() => setIsUserPanelOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem 1.5rem',
                    color: 'rgba(244,235,208,0.7)',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                    fontSize: '0.9rem',
                    borderLeft: '4px solid transparent',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(244,235,208,0.03)';
                    e.currentTarget.style.color = '#bc9c22';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'rgba(244,235,208,0.7)';
                  }}
                >
                  <Building size={18} />
                  <span style={{ fontWeight: '500' }}>Admin Profile</span>
                </Link>

                <Link
                  to="/admin/system/security"
                  onClick={() => setIsUserPanelOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem 1.5rem',
                    color: 'rgba(244,235,208,0.7)',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                    fontSize: '0.9rem',
                    borderLeft: '4px solid transparent',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(244,235,208,0.03)';
                    e.currentTarget.style.color = '#bc9c22';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'rgba(244,235,208,0.7)';
                  }}
                >
                  <Lock size={18} />
                  <span style={{ fontWeight: '500' }}>Change Password</span>
                </Link>

                <button
                  onClick={() => {
                    setIsUserPanelOpen(false);
                    apiRequest('/admin/logout', { method: 'POST' }).catch((error) => {
                      if (error.status !== 401) console.error('Could not revoke the admin session:', error);
                    });
                    clearAdminAuthentication();
                    navigate('/admin/login');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem 1.5rem',
                    color: '#ff5252',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                    backgroundColor: 'transparent',
                    border: 'none',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    borderLeft: '4px solid transparent',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,82,82,0.05)'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <LogOut size={18} />
                  <span style={{ fontWeight: '600' }}>Logout</span>
                </button>
              </div>

              <div style={{ marginTop: 'auto', padding: '1.5rem', textAlign: 'center', borderTop: '1px solid rgba(188,156,34,0.1)' }}>
                {(companyDetails?.displayName || companyDetails?.name) && (
                  <p style={{ color: 'rgba(244,235,208,0.3)', fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                    © {new Date().getFullYear()} {companyDetails.displayName || companyDetails.name}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* This area now scrolls independently */}
        <main className="admin-scroll-area" style={styles.scrollableContent}>
          <div className="admin-content" style={styles.contentPadding}>
            <Outlet />
          </div>
        </main>

        {/* Custom Popalet Modal (Global Notification) */}
        {notification && (
          <div style={styles.notificationOverlay}>
            <div style={styles.notificationCard}>
              <div style={styles.notificationIcon}>
                <CheckCircle size={48} color="#bc9c22" strokeWidth={1.5} />
              </div>

              <div style={styles.notificationBody}>
                <h4 style={styles.notificationTitle}>{notification.type === 'error' ? 'Error Occurred' : 'Action Successful'}</h4>
                <p style={styles.notificationMessage}>{notification.message}</p>
              </div>

              <button
                onClick={() => notify(null)}
                style={styles.notificationOkBtn}
              >
                Okay
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    width: '100%',
    height: '100vh',
    backgroundColor: '#f4ebd0',
    color: '#2c1f05',
    overflow: 'hidden',
    position: 'relative',
  },
  sidebar: {
    backgroundColor: '#2c1f05',
    borderRight: '1px solid rgba(188,156,34,0.15)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 2000,
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    overflow: 'hidden',
  },
  sidebarHeader: {
    height: '56px',
    flexShrink: 0,
    borderBottom: '1px solid rgba(188,156,34,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 1rem',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  sidebarLogo: {
    maxHeight: '45px',
    maxWidth: '100%',
    width: 'auto',
    objectFit: 'contain',
  },
  sidebarNavScroll: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  nav: {
    padding: '0.5rem 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap',
    fontSize: '0.88rem',
    fontFamily: 'inherit',
    padding: '0.8rem 1.5rem',
    borderRadius: '0',
    margin: '0',
    width: '100%',
  },
  iconWrapper: {
    width: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  groupWrapper: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  subItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
    paddingLeft: '0',
    marginTop: '0',
    marginBottom: '0.5rem',
  },
  subNavItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.65rem 1.5rem 0.65rem 4rem',
    textDecoration: 'none',
    fontSize: '0.82rem',
    transition: 'all 0.2s ease',
    borderRadius: '0',
    margin: '0',
    width: '100%',
  },
  badge: {
    backgroundColor: '#F59E0B',
    color: '#000',
    fontSize: '0.65rem',
    fontWeight: 800,
    borderRadius: '10px',
    padding: '0.1rem 0.45rem',
    minWidth: '18px',
    textAlign: 'center',
  },
  sidebarFooter: {
    flexShrink: 0,
    borderTop: '1px solid rgba(188,156,34,0.25)',
  },
  logoutBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '1.2rem',
    padding: '1rem',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#f4c44a',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  mainWrapper: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    minWidth: 0,
    overflow: 'hidden',
    transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  topBar: {
    height: '56px',
    flexShrink: 0,
    padding: '0 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(88,73,16,0.15)',
    backgroundColor: '#584910',
    zIndex: 1500,
  },
  topBarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  menuBtn: {
    background: 'none',
    border: 'none',
    color: '#f4ebd0',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.6rem',
    borderRadius: '4px',
    backgroundColor: 'rgba(244,235,208,0.08)',
  },
  breadcrumb: {
    fontSize: '0.9rem',
    color: 'rgba(244,235,208,0.85)',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'rgba(244,235,208,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#f4ebd0',
    border: '1px solid rgba(188,156,34,0.4)',
  },
  topBarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
  },
  notifBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    transition: 'all 0.3s ease',
  },
  notifBadge: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    backgroundColor: '#ff4444',
    color: 'white',
    fontSize: '0.65rem',
    fontWeight: '800',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #584910',
  },
  notifDropdown: {
    position: 'absolute',
    top: 'calc(100% + 15px)',
    right: '-10px',
    width: '320px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
    zIndex: 2000,
    border: '1px solid rgba(188,156,34,0.15)',
    overflow: 'hidden',
    animation: 'scaleIn 0.3s ease-out',
  },
  notifHeader: {
    padding: '1.2rem 1.5rem',
    borderBottom: '1px solid rgba(88,73,16,0.08)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fcfaf5',
  },
  notifTitle: {
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: '800',
    color: '#584910',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  notifCount: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: 'white',
    backgroundColor: '#bc9c22',
    padding: '0.2rem 0.6rem',
    borderRadius: '50px',
  },
  notifList: {
    maxHeight: '350px',
    overflowY: 'auto',
  },
  notifItem: {
    display: 'flex',
    gap: '1.2rem',
    padding: '1.2rem 1.5rem',
    textDecoration: 'none',
    borderBottom: '1px solid rgba(88,73,16,0.05)',
    transition: 'background 0.3s ease',
  },
  notifIconSmall: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notifText: {
    fontSize: '0.9rem',
    color: '#2c1f05',
    lineHeight: '1.4',
    marginBottom: '0.2rem',
  },
  notifTime: {
    fontSize: '0.75rem',
    color: '#7a6535',
  },
  notifEmpty: {
    padding: '3rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    color: '#7a6535',
    fontSize: '0.9rem',
  },
  notifFooter: {
    padding: '1rem',
    textAlign: 'center',
    backgroundColor: '#fcfaf5',
    borderTop: '1px solid rgba(88,73,16,0.05)',
  },
  viewAllNotif: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#bc9c22',
    textDecoration: 'none',
  },
  scrollableContent: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: '#f4ebd0',
  },
  contentPadding: {
    padding: '1.5rem',
    maxWidth: '1600px',
    margin: '0 auto',
    width: '100%',
  },
  notificationOverlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(8px)',
    animation: 'fadeIn 0.3s ease-out',
  },
  notificationCard: {
    padding: '2.5rem 2rem',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    width: '100%',
    maxWidth: '380px',
    boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
    border: '1px solid rgba(188,156,34,0.3)',
    backgroundColor: '#fff',
    position: 'relative',
    animation: 'scaleIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  notificationIcon: {
    backgroundColor: 'rgba(188,156,34,0.08)',
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.5rem'
  },
  notificationBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    marginBottom: '1rem'
  },
  notificationTitle: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#584910',
    fontFamily: 'var(--font-heading)',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
  },
  notificationMessage: {
    fontSize: '0.95rem',
    color: '#7a6535',
    lineHeight: '1.5',
    padding: '0 10px'
  },
  notificationOkBtn: {
    backgroundColor: '#bc9c22',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    padding: '0.9rem 0',
    width: '100%',
    fontSize: '0.95rem',
    fontWeight: '700',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(188, 156, 34, 0.25)',
  },
  notificationTopClose: {
    position: 'absolute',
    top: '1.2rem',
    right: '1.2rem',
    background: 'none',
    border: 'none',
    color: '#bc9c22',
    opacity: 0.5,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
};

export default AdminLayout;
