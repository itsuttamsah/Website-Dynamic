import { useHotel } from '../context/HotelContext';
import { Link } from 'react-router-dom';
import { Calendar, Users, MapPin, ArrowRight } from 'lucide-react';

const Events = () => {
  const { events, eventsHero, openBookingModal } = useHotel();

  const eventList = Object.keys(events).map((key, index) => ({
    slug: key,
    isEven: index % 2 === 0,
    ...events[key]
  }));

  return (
    <div style={styles.page}>
      {/* Hero Section */}
      <section style={{ ...styles.hero, backgroundImage: `url("${eventsHero.image}")` }}>
        <div style={styles.heroOverlay}></div>
        <div className="container" style={styles.heroContainer}>
          <h1 className="animate-fade-in delay-1" style={styles.heroTitle}>{eventsHero.text}</h1>
        </div>
      </section>

      <section style={styles.introSection}>
        <div className="container" style={styles.introFlex}>
          <div style={styles.introLeft}>
            <h2 style={styles.sectionTitle}>{eventsHero.introTitle}</h2>
            <p style={styles.sectionDesc}>{eventsHero.introDesc}</p>
          </div>
        </div>
      </section>
      {/* Events Showcase */}
      <section style={styles.showcaseSection}>
        <div className="container">
          <div className="showcase-grid mobile-card-carousel" style={styles.showcaseGrid} tabIndex={0} aria-label="Event venues. Swipe horizontally to browse.">
            {eventList.map((item) => (
              <div key={item.slug} className="mobile-card-carousel__card" style={styles.eventCard}>
                <div className="event-listing-image" style={{...styles.eventImage, backgroundImage: `url("${item.image}")`}}>
                  <div style={styles.imageOverlay}></div>
                </div>
                
                <div className="event-listing-content" style={styles.eventCardContent}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <span style={styles.categoryBadge}>{item.capacity}</span>
                  </div>
                  
                  <h2 style={styles.eventTitle}>{item.title}</h2>
                  <p style={styles.eventSubtitle}>{item.subtitle}</p>
                  <div style={styles.divider}></div>
                  <p className="event-listing-description" style={styles.eventDescription}>{item.description}</p>
                  
                  <div className="event-listing-features" style={styles.featuresList}>
                    {(item.features || []).map((feat, idx) => (
                      <div key={idx} style={styles.featureItem}>
                        <div style={styles.featureDot}></div>
                        <span>{feat.name || feat}</span>
                      </div>
                    ))}
                  </div>

                  <Link to={`/events/${item.slug}`} style={{ textDecoration: 'none' }}>
                    <button className="btn btn-primary" style={styles.ctaBtn}>
                      PLAN YOUR EVENT <ArrowRight size={18} style={{ marginLeft: '10px' }} />
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {eventList.length > 1 && <p className="mobile-carousel-hint" aria-hidden="true">Swipe to explore events <ArrowRight size={15} /></p>}
        </div>
      </section>

      {/* Plan Your Event Section */}
      <section style={styles.planSection}>
        <div className="container">
          <div className="plan-card" style={styles.planCard}>
            <div style={styles.planText}>
              <h2 style={styles.planTitle}>Tailored To Your Vision</h2>
              <p style={styles.planSub}>
                Contact our expert event planners to begin crafting your bespoke experience.
                Our team is dedicated to bringing your unique vision to life with precision and style.
              </p>
            </div>
            <div className="plan-actions" style={styles.planActions}>
              <button className="btn btn-primary" style={styles.planBtn} onClick={() => openBookingModal('event')}>GET IN TOUCH</button>
              <button className="btn btn-outline" style={{ ...styles.planBtn, borderColor: 'rgba(255,255,255,0.2)', color: 'var(--color-text)' }}>DOWNLOAD BROCHURE</button>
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
    overflowX: 'hidden',
  },
  hero: {
    height: '85vh',
    position: 'relative',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(10,10,10,1))',
  },
  heroContainer: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '900px',
  },
  heroBadge: {
    display: 'block',
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '5px',
    fontSize: '0.9rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
  },
  heroTitle: {
    fontSize: 'clamp(3rem, 8vw, 5.5rem)',
    fontFamily: 'var(--font-heading)',
    lineHeight: '1.1',
    marginBottom: '2rem',
    textShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  heroSub: {
    fontSize: '1.3rem',
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '300',
    maxWidth: '700px',
    margin: '0 auto',
    lineHeight: '1.6',
  },
  introSection: { padding: '6rem 0', backgroundColor: 'var(--color-surface)' },
  introFlex: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  introLeft: { maxWidth: '700px' },
  sectionTitle: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', marginBottom: '1rem' },
  sectionDesc: { fontSize: '1rem', color: 'var(--color-text-muted)', maxWidth: '500px' },
  showcaseSection: { padding: '10px 0' },
  showcaseGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem' },
  eventCard: { backgroundColor: 'var(--color-surface-raised)', borderRadius: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.4s ease' },
  eventImage: { height: '350px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  imageOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)' },
  eventCardContent: { padding: '3rem' },
  categoryBadge: { color: 'var(--color-accent)', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase', border: '1px solid var(--color-accent)', padding: '0.4rem 1rem', borderRadius: '50px', display: 'inline-block' },
  eventTitle: { fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem', lineHeight: '1.2' },
  eventSubtitle: { fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '1.5rem' },
  divider: { width: '60px', height: '1px', backgroundColor: 'var(--color-accent)', marginBottom: '2rem' },
  eventDescription: { fontSize: '1rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.5)', marginBottom: '2.5rem', minHeight: '80px' },
  featuresList: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '3rem' },
  featureItem: { display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  featureDot: { width: '6px', height: '6px', backgroundColor: 'var(--color-accent)', borderRadius: '50%' },
  ctaBtn: { width: '100%', padding: '1.2rem', fontSize: '0.9rem', letterSpacing: '2px', fontWeight: '700' },
  planSection: {
    padding: '10px 0',
    backgroundColor: 'var(--color-background)',
  },
  planCard: {
    padding: '5rem',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '3rem',
    borderRadius: '15px',
    border: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: 'var(--color-surface-raised)'
  },
  planText: {
    flex: '1',
  },
  planTitle: {
    fontSize: '3rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1.5rem',
  },
  planSub: {
    fontSize: '1.2rem',
    color: 'rgba(255,255,255,0.6)',
    lineHeight: '1.7',
  },
  planActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    width: 'min(300px, 100%)',
  },
  planBtn: {
    padding: '1.2rem',
    fontWeight: '700',
    letterSpacing: '2px',
  }
};

export default Events;
