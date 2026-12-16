import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { 
  Utensils, User, ShieldCheck, MapPin, Wind, 
  Calendar, Tv, Wifi, Users, Star, ArrowLeft,
  Sparkles, Music, Camera, Mic
} from 'lucide-react';

const iconMap = {
  Utensils, User, ShieldCheck, MapPin, Wind, 
  Calendar, Tv, Wifi, Users, Star, Sparkles,
  Music, Camera, Mic
};

const EventDetail = () => {
  const { slug } = useParams();
  const { events, footerSettings, openBookingModal } = useHotel();
  const event = events[slug];

  if (!event) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text)', backgroundColor: 'var(--color-background)' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem' }}>Venue Category Not Found</h2>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Hero Section */}
      <section style={{...styles.hero, backgroundImage: `url("${event.image}")`}}>
        <div style={styles.heroOverlay}>
          <div className="container" style={styles.heroContent}>
            <div style={styles.heroInfo}>
              <h1 style={styles.heroTitle}>{event.heroText || event.title}</h1>
              {event.heroSubText && <p style={styles.heroSubText}>{event.heroSubText}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section style={styles.contentSection}>
        <div className="container" style={styles.layout}>
          {/* Info Side */}
          <div style={styles.mainInfo}>
            <div style={styles.introHeader}>
              <h2 style={styles.sectionTitle}>{event.title} Overview</h2>
              <div style={styles.accentLine}></div>
              <p style={styles.description}>{event.description}</p>
            </div>

            <h3 style={styles.subHeading}>Signature Features</h3>
            <div style={styles.featuresGrid}>
              {(event.features || []).map((feature, i) => {
                const Icon = iconMap[feature.icon] || Sparkles;
                return (
                  <div key={i} style={styles.featureItem}>
                    <div style={styles.iconBox}>
                      <Icon size={24} color="var(--color-accent)" strokeWidth={1.5} />
                    </div>
                    <span style={styles.featureName}>{feature.name}</span>
                  </div>
                );
              })}
            </div>

            {/* HIGHLIGHTS SECTION */}
            {(event.highlights || []).length > 0 && (
              <div style={{ marginTop: '4rem' }}>
                <h3 style={styles.subHeading}>Venue Highlights</h3>
                <div style={styles.highlightGrid}>
                  {event.highlights.map((hl, i) => {
                    const IconComp = iconMap[hl.icon] || Star;
                    return (
                      <div key={i} style={styles.highlightItem}>
                        <IconComp size={30} color="var(--color-accent)" />
                        <h4>{hl.title}</h4>
                        <p>{hl.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SETUPS SECTION */}
            {(event.setups || []).length > 0 && (
              <div style={{ marginTop: '4rem' }}>
                <h3 style={styles.subHeading}>Venue Setups</h3>
                <div style={styles.setupsGrid}>
                  {event.setups.map((setup, i) => (
                    <div key={i} style={styles.setupItem}>
                      <Users size={20} color="var(--color-accent)" />
                      <div>
                        <strong>{setup.name}</strong>
                        <span>{setup.capacity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PACKAGES SECTION */}
            {(event.packages || []).length > 0 && (
              <div style={{ marginTop: '4rem' }}>
                <h3 style={styles.subHeading}>Event Packages</h3>
                <div style={styles.packagesGrid}>
                  {event.packages.map((pkg, i) => (
                    <div key={i} style={styles.packageCard}>
                      <div style={styles.packageHead}>
                        <h4>{pkg.name}</h4>
                        <span style={styles.packagePrice}>{pkg.price}</span>
                      </div>
                      <p style={styles.packageType}>{pkg.type}</p>
                      <ul style={styles.packageList}>
                        {pkg.items.split(/[,\n]/).map((item, idx) => (
                          <li key={idx}>{item.trim()}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Card */}
          <div style={styles.sidebar}>
            <div style={styles.bookingCard}>
              <h4 style={styles.cardTitle}>Inquire About This Venue</h4>
              <p style={styles.cardSub}>Our events team will respond within 24 hours.</p>
              
              <div style={styles.cardDetails}>
                <div style={styles.cardDetailRow}>
                  <Users size={18} color="var(--color-accent)" />
                  <span>Capacity: {event.capacity}</span>
                </div>
                <div style={styles.cardDetailRow}>
                  <MapPin size={18} color="var(--color-accent)" />
                  <span>Premier Locations</span>
                </div>
              </div>

              <button 
                className="btn btn-primary" 
                style={styles.bookingBtn}
                onClick={() => openBookingModal('event', slug)}
              >
                REQUEST A PROPOSAL
              </button>
              <div style={styles.resContact}>
                <span>Or call us directly at:</span>
                <strong>{footerSettings.phone}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    minHeight: '100vh',
  },
  hero: {
    height: '100vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    position: 'relative',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(10,10,10,1) 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    paddingBottom: '8rem',
  },
  heroContent: {
    width: '100%',
    textAlign: 'center',
    position: 'relative',
    zIndex: 2,
  },
  heroInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 'clamp(3rem, 7vw, 6rem)',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1rem',
    lineHeight: '1.1',
    maxWidth: '900px',
  },
  heroSubText: {
    fontSize: '1.2rem',
    color: 'rgba(255,255,255,0.7)',
    maxWidth: '800px',
    lineHeight: '1.6',
    marginTop: '1rem',
    marginBottom: '2.5rem',
  },
  contentSection: {
    padding: '8rem 0',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '5rem',
  },
  mainInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4rem',
  },
  introHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  accentLine: {
    width: '80px',
    height: '2px',
    backgroundColor: 'var(--color-accent)',
    marginBottom: '3rem',
  },
  sectionTitle: {
    fontSize: '3.5rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1.5rem',
  },
  subHeading: {
    fontSize: '1.8rem',
    fontFamily: 'var(--font-heading)',
    color: 'var(--color-accent)',
    marginBottom: '2rem',
  },
  description: {
    fontSize: '1.2rem',
    lineHeight: '1.9',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: '5rem',
    fontWeight: '300',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '2rem',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    padding: '2rem',
    backgroundColor: 'var(--color-surface-raised)',
    borderRadius: '15px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  iconBox: {
    width: '45px',
    height: '45px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureName: {
    fontSize: '1rem',
    fontWeight: '500',
    letterSpacing: '1px',
  },
  highlightGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '3rem',
    marginTop: '2rem'
  },
  highlightItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  setupsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
  },
  setupItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.2rem',
    padding: '1.5rem',
    backgroundColor: 'var(--color-surface-raised)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  packagesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '3rem',
  },
  packageCard: {
    padding: '3rem',
    backgroundColor: 'var(--color-surface-raised)',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  packageHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '0.5rem'
  },
  packagePrice: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'var(--color-accent)'
  },
  packageType: {
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '2rem'
  },
  packageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    listStyle: 'none',
    padding: 0,
    fontSize: '1rem',
    color: 'rgba(255,255,255,0.7)'
  },
  sidebar: {
    position: 'relative',
  },
  bookingCard: {
    position: 'sticky',
    top: '120px',
    padding: '3.5rem 3rem',
    borderRadius: '25px',
    border: '1px solid rgba(255,255,255,0.1)',
    textAlign: 'center',
    backgroundColor: 'var(--color-surface-raised)'
  },
  cardTitle: {
    fontSize: '1.6rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1rem',
  },
  cardSub: {
    fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: '1.6',
    marginBottom: '2.5rem',
  },
  cardDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
    marginBottom: '3rem',
  },
  cardDetailRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    fontSize: '1rem',
    color: 'rgba(255,255,255,0.8)',
  },
  bookingBtn: {
    width: '100%',
    padding: '1.2rem',
    marginBottom: '1rem',
    fontWeight: '700',
    letterSpacing: '2px',
    fontSize: '0.85rem',
  },
  resContact: {
    marginTop: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.4)'
  }
};

export default EventDetail;
