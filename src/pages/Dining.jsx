import React from 'react';
import { Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Utensils, Clock, MapPin, ArrowRight, Star, Wine, Coffee, Flame } from 'lucide-react';

const Dining = () => {
  const { dining, diningHero, openBookingModal, diningSignatureFeatures } = useHotel();

  const diningList = Object.keys(dining).map((slug, index) => ({
    slug,
    isEven: index % 2 === 0,
    ...dining[slug]
  }));

  return (
    <div style={styles.page}>
      {/* Cinematic Hero */}
      <section style={{ ...styles.hero, backgroundImage: `url("${diningHero.image}")` }}>
        <div style={styles.heroOverlay}></div>
        <div className="container" style={styles.heroContent}>
          <h1 className="animate-fade-in delay-1" style={styles.heroTitle}>{diningHero.text}</h1>
        </div>
      </section>

      <section style={styles.introSection}>
        <div className="container" style={styles.introFlex}>
          <div style={styles.introLeft}>
            <h2 style={styles.sectionTitle}>{diningHero.introTitle}</h2>
            <p style={styles.sectionDesc}>{diningHero.introDesc}</p>
          </div>
        </div>
      </section>

      {/* Dining Showcase */}
      <section style={styles.showcaseSection}>
        <div className="container">
          <div className="showcase-grid mobile-card-carousel" style={styles.showcaseGrid} tabIndex={0} aria-label="Dining venues. Swipe horizontally to browse.">
            {diningList.map((item) => (
              <div key={item.slug} className="mobile-card-carousel__card" style={styles.diningCard}>
                <div className="dining-listing-image" style={{...styles.diningImage, backgroundImage: `url("${item.image}")`}}>
                  <div style={styles.imageOverlay}></div>
                </div>
                
                <div className="dining-listing-content" style={styles.cardContent}>
                  <div style={styles.headerRow}>
                    <span style={styles.cuisineTag}>{item.cuisine || item.type}</span>
                    <div style={styles.rating}>
                      {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="var(--color-accent)" color="var(--color-accent)" />)}
                    </div>
                  </div>
                  
                  <h2 style={styles.diningTitle}>{item.title}</h2>
                  <div style={styles.goldDivider}></div>
                  <p className="dining-listing-description" style={styles.diningDesc}>{item.description}</p>
                  
                  <div className="dining-listing-info" style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <Clock size={18} color="var(--color-accent)" />
                      <span>{item.hours}</span>
                    </div>
                    <div style={styles.infoItem}>
                      <Utensils size={18} color="var(--color-accent)" />
                      <span>{item.type}</span>
                    </div>
                  </div>

                  <div className="dining-actions" style={styles.actions}>
                    <Link to={`/dining/${item.slug}`} className="btn btn-outline" style={styles.btn}>
                      EXPLORE MENU
                    </Link>
                    <button className="btn btn-primary" style={styles.btn} onClick={() => openBookingModal('dining', item.slug)}>RESERVE A TABLE</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {diningList.length > 1 && <p className="mobile-carousel-hint" aria-hidden="true">Swipe to explore dining <ArrowRight size={15} /></p>}
        </div>
      </section>

      {/* Signature Features */}
      <section style={styles.signatureSection}>
        <div className="container">
          <div className="dining-signature-grid" style={styles.signatureGrid}>
            {diningSignatureFeatures.map((sig) => {
              const icons = { Wine, Coffee, Flame, Star, Utensils };
              const IconComp = icons[sig.icon] || Wine;
              return (
                <div key={sig.id} style={styles.sigBox}>
                  <IconComp size={48} color="var(--color-accent)" strokeWidth={1} />
                  <h4 style={styles.sigTitle}>{sig.title}</h4>
                  <p style={styles.sigText}>{sig.desc}</p>
                </div>
              );
            })}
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
  heroContent: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '900px',
  },
  heroBadge: {
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '5px',
    fontSize: '0.9rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
    display: 'block',
  },
  heroTitle: {
    fontSize: 'clamp(3rem, 8vw, 5.5rem)',
    fontFamily: 'var(--font-heading)',
    lineHeight: '1.1',
    marginBottom: '2rem',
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
  showcaseSection: { padding: '4rem 0 10rem', backgroundColor: 'var(--color-background)' },
  showcaseGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem' },
  diningCard: { backgroundColor: 'var(--color-surface-raised)', borderRadius: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.4s ease' },
  diningImage: { height: '350px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  imageOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)' },
  cardContent: { padding: '3rem' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  cuisineTag: { color: 'var(--color-accent)', fontSize: '0.85rem', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: '600' },
  rating: { display: 'flex', gap: '4px' },
  diningTitle: { fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '1.5rem' },
  goldDivider: { width: '60px', height: '1px', backgroundColor: 'var(--color-accent)', marginBottom: '2.5rem' },
  diningDesc: { fontSize: '1rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.5)', marginBottom: '3rem', minHeight: '80px' },
  infoGrid: { display: 'flex', gap: '2.5rem', marginBottom: '3rem' },
  infoItem: { display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', fontWeight: '500' },
  actions: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  btn: { padding: '1.2rem', fontSize: '0.85rem', letterSpacing: '2px', fontWeight: '700', borderRadius: '0' },
  signatureSection: {
    padding: '10rem 0',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  signatureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '4rem',
  },
  sigBox: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2rem',
  },
  sigTitle: {
    fontSize: '1.8rem',
    fontFamily: 'var(--font-heading)',
  },
  sigText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '1rem',
    lineHeight: '1.7',
    maxWidth: '300px',
  },
};

export default Dining;
