import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import BookingModal from './BookingModal';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileActiveDropdown, setMobileActiveDropdown] = useState(null);
  const mobileToggleRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const location = useLocation();
  const { rooms, dining, events, openBookingModal, headerSettings, menuLinks } = useHotel();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    const handleResize = () => {
      if (window.innerWidth > 1200) {
        setIsMobileMenuOpen(false);
        setMobileActiveDropdown(null);
      }
    };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusableItems = () => Array.from(
      mobileMenuRef.current?.querySelectorAll('a[href], button:not([disabled])') || [],
    ).filter((item) => item.getClientRects().length > 0);

    getFocusableItems()[0]?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setMobileActiveDropdown(null);
        mobileToggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusableItems = getFocusableItems();
      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];
      if (!firstItem || !lastItem) return;

      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setMobileActiveDropdown(null);
  };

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
      <div className="navbar-main-bar" style={{
        ...styles.mainBar,
        borderBottom: isScrolled ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div className="container navbar-main-container" style={styles.mainContainer}>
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
                            className="logo-mobile navbar-logo-image"
                    style={{ height: '75px', width: 'auto' }}
                  />
                )}
                <img 
                  src={isScrolled && headerSettings.logoWhiteImage ? headerSettings.logoWhiteImage : (headerSettings.logoImage || headerSettings.logoWhiteImage)} 
                  alt={headerSettings.logoText} 
                  className="logo-desktop navbar-logo-image"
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

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => {
              if (isMobileMenuOpen) closeMobileMenu();
              else setIsMobileMenuOpen(true);
            }}
            className="mobile-toggle"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="mobile-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeMobileMenu();
              mobileToggleRef.current?.focus();
            }
          }}
        >
          <div className="mobile-menu-panel" ref={mobileMenuRef}>
            {navLinks.map((link, index) => {
              const submenuId = `mobile-submenu-${index}`;
              const isSubmenuOpen = mobileActiveDropdown === link.name;

              return (
                <div key={link.name} className="mobile-nav-item">
                  <div className="mobile-nav-row">
                    <Link
                      to={link.path}
                      onClick={closeMobileMenu}
                      className="mobile-nav-link"
                      aria-current={location.pathname === link.path ? 'page' : undefined}
                    >
                      {link.displayName}
                    </Link>
                    {link.dropdown && (
                      <button
                        type="button"
                        onClick={() => setMobileActiveDropdown(isSubmenuOpen ? null : link.name)}
                        className="mobile-submenu-toggle"
                        aria-label={`${isSubmenuOpen ? 'Hide' : 'Show'} ${link.displayName} submenu`}
                        aria-expanded={isSubmenuOpen}
                        aria-controls={submenuId}
                      >
                        <ChevronDown
                          size={20}
                          aria-hidden="true"
                          style={{
                            transform: isSubmenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          }}
                        />
                      </button>
                    )}
                  </div>

                  {link.dropdown && (
                    <div id={submenuId} className="mobile-submenu" hidden={!isSubmenuOpen}>
                      {link.dropdown.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          onClick={closeMobileMenu}
                          className="mobile-submenu-link"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                openBookingModal('room');
              }}
              className="btn btn-primary mobile-book-btn"
            >
              BOOK NOW
            </button>
          </div>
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
