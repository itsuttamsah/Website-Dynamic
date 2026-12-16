import React from 'react';
import { useParams } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { 
  Utensils, Clock, MapPin, Star, Wine, Shield, Coffee, Flame, Sparkles 
} from 'lucide-react';

const DiningDetail = () => {
  const { slug } = useParams();
  const { dining, footerSettings, openBookingModal, diningRatingTagline } = useHotel();
  const venue = dining[slug];

  if (!venue) {
    return <div style={{ padding: '10rem', textAlign: 'center', color: 'var(--color-text)' }}>Venue not found.</div>;
  }

  return (
    <div style={styles.page}>
      {/* FULL SCREEN HERO */}
      <section style={{...styles.hero, backgroundImage: `url("${venue.image}")`}}>
        <div style={styles.heroOverlay}>
          <div className="container" style={styles.heroContent}>
            <div style={styles.heroInfo}>
              <h1 style={styles.heroTitle}>{venue.heroText || venue.title}</h1>
              {venue.heroSubText && <p style={styles.heroSubText}>{venue.heroSubText}</p>}
              {diningRatingTagline && <p style={styles.ratingText}>{diningRatingTagline}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* VENUE OVERVIEW */}
      <section style={styles.overviewSection}>
        <div className="container" style={styles.overviewGrid}>
          <div style={styles.overviewLeft}>
            <h2 style={styles.sectionTitle}>The Concept</h2>
            <div style={styles.accentLine}></div>
            <p style={styles.description}>{venue.description}</p>
            
            <div style={styles.detailGrid}>
                {venue.cuisine && <div style={styles.detailItem}>
                  <Utensils color="var(--color-accent)" />
                  <div><span style={styles.detailLabel}>Cuisine Type</span><span style={styles.detailVal}>{venue.cuisine}</span></div>
                </div>}
                {venue.hours && <div style={styles.detailItem}>
                  <Clock color="var(--color-accent)" />
                  <div><span style={styles.detailLabel}>Opening Hours</span><span style={styles.detailVal}>{venue.hours}</span></div>
                </div>}
                {venue.location && <div style={styles.detailItem}>
                  <MapPin color="var(--color-accent)" />
                  <div><span style={styles.detailLabel}>Location</span><span style={styles.detailVal}>{venue.location}</span></div>
                </div>}
                {venue.dressCode && <div style={styles.detailItem}>
                  <Shield color="var(--color-accent)" />
                  <div><span style={styles.detailLabel}>Dress Code</span><span style={styles.detailVal}>{venue.dressCode}</span></div>
                </div>}
            </div>
          </div>

          <div style={styles.overviewRight}>
            <div style={styles.reservationCard}>
                <h3 style={styles.resTitle}>Reserve a Table</h3>
                <p style={styles.resText}>Experience culinary excellence. We recommend booking in advance.</p>
                <button className="btn btn-primary" style={styles.resBtn} onClick={() => openBookingModal('dining', slug)}>BOOK NOW</button>
                <div style={styles.resContact}>
                    <span>Or call us directly at:</span>
                    <strong>{footerSettings.phone}</strong>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS SECTION */}
      {(venue.highlights || []).length > 0 && <section style={styles.highlightSection}>
        <div className="container">
            <h2 style={{...styles.sectionTitle, textAlign: 'center'}}>Venue Highlights</h2>
            <div style={styles.highlightGrid}>
                {venue.highlights.map((hl, i) => {
                    // Simple Icon Lookup
                    const icons = { Wine, Coffee, Utensils, Clock, MapPin, Star, Flame, Sparkles };
                    const IconComp = icons[hl.icon] || Star;
                    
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
      </section>}

      {/* DYNAMIC MENU SECTION */}
      {(venue.menuCategories || []).length > 0 && (
        <section style={styles.menuSection}>
          <div className="container">
            <div style={styles.menuHeader}>
              <h2 style={styles.sectionTitle}>The Culinary Menu</h2>
              <div style={styles.accentLine}></div>
              <p style={styles.menuSubtitle}>A symphony of local ingredients and global techniques</p>
            </div>

            <div style={styles.menuCategoriesGrid}>
              {venue.menuCategories.map((category) => (
                <div key={category.id} style={styles.categoryWrap}>
                  <div style={styles.categoryHead}>
                    <h3 style={styles.categoryTitle}>{category.name}</h3>
                  </div>
                  <div style={styles.menuItemsList}>
                    {category.items.map((item, idx) => (
                      <div key={idx} style={styles.menuItem}>
                        <div style={styles.itemMain}>
                          <div style={styles.itemHeader}>
                            <h4 style={styles.itemName}>
                              {item.name}
                              {item.dietary !== 'None' && (
                                <span style={{
                                  ...styles.dietaryBadge,
                                  color: item.dietary === 'Veg' ? '#4ade80' : '#f87171'
                                }}>
                                  ({item.dietary})
                                </span>
                              )}
                            </h4>
                            <span style={styles.itemPrice}>${item.price}</span>
                          </div>
                          <p style={styles.itemDesc}>{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

const styles = {
  page: { 
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    minHeight: '100vh'
  },
  hero: {
    height: '100vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    position: 'relative',
  },
  heroOverlay: {
    height: '100%',
    width: '100%',
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(10,10,10,1) 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    paddingBottom: '8rem',
  },
  heroContent: { width: '100%', textAlign: 'center' },
  heroInfo: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  backLink: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '0.8rem', 
    color: 'var(--color-accent)', 
    textTransform: 'uppercase', 
    fontSize: '0.85rem', 
    letterSpacing: '3px', 
    marginBottom: '3rem', 
    textDecoration: 'none',
    fontWeight: '600'
  },
  heroTag: { 
    fontSize: '0.95rem', 
    textTransform: 'uppercase', 
    letterSpacing: '5px', 
    color: 'var(--color-accent)', 
    marginBottom: '1.5rem', 
    display: 'block',
    fontWeight: '600'
  },
  heroTitle: { 
    fontSize: 'clamp(3rem, 7vw, 6rem)', 
    fontFamily: 'var(--font-heading)', 
    marginBottom: '1rem', 
    lineHeight: '1.1',
    maxWidth: '900px'
  },
  rating: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' },
  ratingText: { 
    fontSize: '0.95rem', 
    color: 'rgba(255,255,255,0.5)', 
    marginLeft: '1.5rem',
    letterSpacing: '1px'
  },

  overviewSection: { padding: '10rem 0' },
  overviewGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
    gap: '5rem' 
  },
  sectionTitle: { 
    fontSize: '3.5rem', 
    fontFamily: 'var(--font-heading)', 
    marginBottom: '1.5rem' 
  },
  accentLine: { 
    width: '80px', 
    height: '2px', 
    backgroundColor: 'var(--color-accent)', 
    marginBottom: '3rem' 
  },
  description: { 
    fontSize: '1.2rem', 
    lineHeight: '1.9', 
    color: 'rgba(255,255,255,0.7)', 
    marginBottom: '5rem',
    fontWeight: '300'
  },
  detailGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
    gap: '2rem' 
  },
  detailItem: { 
    display: 'flex', 
    gap: '2rem', 
    alignItems: 'flex-start',
    padding: '2rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: '15px',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  detailLabel: { 
    display: 'block', 
    fontSize: '0.8rem', 
    textTransform: 'uppercase', 
    color: 'rgba(255,255,255,0.4)', 
    letterSpacing: '2px', 
    marginBottom: '0.5rem' 
  },
  detailVal: { 
    display: 'block', 
    fontSize: '1.1rem', 
    fontWeight: '500',
    letterSpacing: '1px'
  },

  overviewRight: { position: 'sticky', top: '140px', alignSelf: 'flex-start' },
  reservationCard: { 
    padding: '4.5rem 3.5rem', 
    borderRadius: '15px',
    border: '1px solid rgba(255,255,255,0.1)', 
    textAlign: 'center',
    backgroundColor: 'var(--color-surface-raised)'
  },
  resTitle: { 
    fontSize: '2.2rem', 
    fontFamily: 'var(--font-heading)', 
    marginBottom: '1.2rem' 
  },
  resText: { 
    fontSize: '1rem', 
    color: 'rgba(255,255,255,0.5)', 
    marginBottom: '3rem',
    lineHeight: '1.7'
  },
  resBtn: { 
    width: '100%', 
    padding: '1.4rem 0', 
    fontSize: '0.9rem', 
    fontWeight: '700',
    letterSpacing: '2px'
  },
  resContact: { 
    marginTop: '3rem', 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '0.8rem', 
    fontSize: '0.9rem', 
    color: 'rgba(255,255,255,0.4)' 
  },

  highlightSection: { 
    padding: '10rem 0', 
    borderTop: '1px solid rgba(255,255,255,0.05)' 
  },
  highlightGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
    gap: '4rem', 
    marginTop: '6rem' 
  },
  highlightItem: { 
    textAlign: 'center', 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    gap: '2rem' 
  },

  menuSection: { padding: '10rem 0 15rem', borderTop: '1px solid rgba(255,255,255,0.05)' },
  menuHeader: { textAlign: 'center', marginBottom: '8rem', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  menuSubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: '1.1rem', letterSpacing: '2px' },
  menuCategoriesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '5rem' },
  categoryWrap: { display: 'flex', flexDirection: 'column', gap: '3rem' },
  categoryTitle: { fontSize: '1.8rem', fontFamily: 'var(--font-heading)', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '3px' },
  menuItemsList: { display: 'flex', flexDirection: 'column', gap: '2.5rem' },
  menuItem: { borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2.5rem' },
  itemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.8rem' },
  itemName: { fontSize: '1.2rem', fontWeight: '600', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '1rem' },
  itemPrice: { fontSize: '1.1rem', color: 'var(--color-accent)', fontWeight: '700' },
  itemDesc: { fontSize: '0.95rem', color: 'rgba(255,255,255,0.4)', lineHeight: '1.6', fontWeight: '300' },
  dietaryBadge: { fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px' },
  heroSubText: {
    fontSize: '1.2rem',
    color: 'rgba(255,255,255,0.7)',
    maxWidth: '800px',
    lineHeight: '1.6',
    marginTop: '1rem',
    marginBottom: '2.5rem'
  }
};

export default DiningDetail;
