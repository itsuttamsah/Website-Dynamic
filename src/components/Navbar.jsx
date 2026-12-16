import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import BookingModal from './BookingModal';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileActiveDropdown, setMobileActiveDropdown] = useState(null);
  const location = useLocation();
  const { rooms, dining, events, openBookingModal, headerSettings, menuLinks } = useHotel();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    const handleResize = () => {
      if (window.innerWidth > 1200) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const roomList = Object.keys(rooms).map(slug => ({ name: rooms[slug].title, path: `/rooms/${slug}` }));
  const diningList = Object.keys(dining).map(slug => ({ name: dining[slug].title, path: `/dining/${slug}` }));
  const eventList = Object.keys(events).map(slug => ({ name: events[slug].title, path: `/events/${slug}` }));

  const navLinks = menuLinks
    .filter(link => link.visible !== false) // Respect visibility
    .sort((a, b) => (a.order || 0) - (b.order || 0)) // Respect sort order
    .map(link => {
      let dropdown = link.dropdown || null;
      
      if (link.useDynamicRooms) dropdown = roomList;
      if (link.useDynamicDining) dropdown = diningList;
      if (link.useDynamicEvents) dropdown = eventList;

      return { 
        ...link, 
        displayName: link.label || link.name, // Use custom label if available
        dropdown 
      };
    });

  return (
    <nav style={{
      ...styles.navbar,
      position: headerSettings.stickyHeader ? 'fixed' : 'relative',
      backgroundColor: isScrolled || !headerSettings.stickyHeader ? 'rgba(10, 10, 10, 0.98)' : 'transparent',
    }}>
      <div style={{
        ...styles.mainBar,
        borderBottom: isScrolled ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div className="container" style={styles.mainContainer}>
          <Link to="/" className="logo">
            {headerSettings.logoImage || headerSettings.logoWhiteImage ? (
              <>
                <style>
                  {`
                    .logo-desktop { display: block; }
                    .logo-mobile { display: none; }
                    @media (max-width: 768px) {
                      .logo-desktop { display: ${headerSettings.logoMobileImage ? 'none' : 'block'}; }
                      .logo-mobile { display: ${headerSettings.logoMobileImage ? 'block' : 'none'}; }
                    }
                  `}
                </style>
                {headerSettings.logoMobileImage && (
                  <img 
                    src={isScrolled && headerSettings.logoMobileWhiteImage ? headerSettings.logoMobileWhiteImage : (headerSettings.logoMobileImage || headerSettings.logoMobileWhiteImage)} 
                    alt={headerSettings.logoText} 
                    className="logo-mobile" 
                    style={{ height: '75px', width: 'auto' }} 
                  />
                )}
                <img 
                  src={isScrolled && headerSettings.logoWhiteImage ? headerSettings.logoWhiteImage : (headerSettings.logoImage || headerSettings.logoWhiteImage)} 
                  alt={headerSettings.logoText} 
                  className="logo-desktop"
                  style={{ height: '75px', width: 'auto' }} 
                />
              </>
            ) : (
              <>{headerSettings.logoText.split(' ').slice(0, -1).join(' ')} <span style={{ color: 'var(--color-accent)' }}>{headerSettings.logoText.split(' ').slice(-1)}</span></>
            )}
          </Link>

          <div className="desktop-menu" style={styles.desktopMenu}>
            {navLinks.map((link) => (
              <div 
                key={link.name} 
                onMouseEnter={() => setActiveDropdown(link.name)}
                onMouseLeave={() => setActiveDropdown(null)}
                style={styles.navItemContainer}
              >
                <Link 
                  to={link.path} 
                  style={{
                    ...styles.navLink,
                    color: location.pathname.startsWith(link.path) && link.path !== '/' ? 'var(--color-accent)' : '#FFF'
                  }}
                >
                  {link.displayName}
                  {link.dropdown && <ChevronDown size={12} style={{ marginLeft: '4px' }} />}
                </Link>

                {link.dropdown && activeDropdown === link.name && (
                  <div className="nav-dropdown">
                    {link.dropdown.map((sub) => (
                      <Link key={sub.path} to={sub.path} className="dropdown-link">
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <button onClick={() => openBookingModal('room')} className="btn btn-primary" style={styles.bookBtn}>BOOK NOW</button>
          </div>

          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="mobile-toggle">
            {isMobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="mobile-overlay">
          {navLinks.map((link) => (
            <div key={link.name} style={{ textAlign: 'center', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Link 
                  to={link.path} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className="mobile-nav-link"
                >
                  {link.displayName}
                </Link>
                {link.dropdown && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileActiveDropdown(mobileActiveDropdown === link.name ? null : link.name);
                    }}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      color: 'var(--color-text)',
                      padding: '0.5rem',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <ChevronDown 
                      size={24} 
                      style={{ 
                        transform: mobileActiveDropdown === link.name ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease'
                      }} 
                    />
                  </button>
                )}
              </div>
              
              {link.dropdown && mobileActiveDropdown === link.name && (
                <div className="mobile-submenu" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem', marginBottom: '1rem' }}>
                  {link.dropdown.map((sub) => (
                    <Link 
                      key={sub.path} 
                      to={sub.path} 
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{ 
                        color: 'rgba(255,255,255,0.7)', 
                        textDecoration: 'none', 
                        fontSize: '1.2rem',
                        fontFamily: 'var(--font-heading)'
                      }}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <button onClick={() => { setIsMobileMenuOpen(false); openBookingModal('room'); }} className="btn btn-primary" style={{ marginTop: '2rem', width: '200px' }}>BOOK NOW</button>
        </div>
      )}
      
      <BookingModal />
    </nav>
  );
};

const styles = {
  navbar: {
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 3000,
    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
    backdropFilter: 'blur(15px)',
  },
  mainBar: { height: '90px', display: 'flex', alignItems: 'center' },
  mainContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  desktopMenu: { display: 'flex', alignItems: 'center', gap: '2.5rem' },
  navItemContainer: { 
    position: 'relative', 
    height: '90px', 
    display: 'flex', 
    alignItems: 'center',
    justifyContent: 'center', // Center the dropdown relative to the link
  },
  navLink: { fontSize: '0.85rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '2px', textDecoration: 'none', display: 'flex', alignItems: 'center' },
  bookBtn: { padding: '0.8rem 2rem', fontSize: '0.8rem', fontWeight: '700', borderRadius: '0', letterSpacing: '2px' },
};

export default Navbar;
