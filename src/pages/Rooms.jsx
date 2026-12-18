import React from 'react';
import { Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Bed, Users, Square, ArrowRight, Wind, Coffee, Shield } from 'lucide-react';

const Rooms = () => {
  const { rooms, roomsHero, openBookingModal } = useHotel();
  
  const roomList = Object.keys(rooms).map(slug => ({
    slug,
    ...rooms[slug]
  }));

  return (
    <div style={styles.page}>
      {/* CINEMATIC HERO SECTION */}
      <section style={{...styles.hero, backgroundImage: `url("${roomsHero.image}")`}}>
        <div style={styles.heroOverlay}>
          <div className="container" style={styles.heroContent}>
            <h1 className="page-hero-title" style={styles.heroTitle}>{roomsHero.text}</h1>
          </div>
        </div>
      </section>
      
      <section style={styles.introSection}>
        <div className="container">
          <div style={styles.introLeft}>
            <h2 style={styles.sectionTitle}>{roomsHero.introTitle}</h2>
            <p style={styles.sectionDesc}>{roomsHero.introDesc}</p>
          </div>
        </div>
      </section>



      {/* ROOM LISTING SECTION */}
      <section style={styles.listSection}>
        <div className="container">
          <div className="rooms-grid mobile-card-carousel" style={styles.grid} tabIndex={0} aria-label="Room options. Swipe horizontally to browse.">
            {roomList.map((room) => (
              <div key={room.slug} className="mobile-card-carousel__card" style={styles.roomCard}>
                <div className="room-listing-image" style={{...styles.roomImage, backgroundImage: `url("${room.image}")`}}>
                    <div style={styles.priceTag}>
                        <span style={styles.priceLabel}>From</span>
                        <span style={styles.priceAmount}>${room.price}</span>
                        <span style={styles.priceUnit}>/ Night</span>
                    </div>
                </div>
                <div className="room-listing-content" style={styles.roomContent}>
                  <div style={styles.cardHeader}>
                    <h3 style={styles.roomTitle}>{room.title}</h3>
                  </div>
                  <p style={styles.roomSubtitle}>{room.subtitle}</p>
                  
                  <div style={styles.divider}></div>
                  
                  <div className="room-card-features" style={styles.roomFeatures}>
                    {room.capacity && <div style={styles.feature}><Users size={16} color="var(--color-accent)" /> {room.capacity}</div>}
                    {room.bedType && <div style={styles.feature}><Bed size={16} color="var(--color-accent)" /> {room.bedType}</div>}
                    {room.size && <div style={styles.feature}><Square size={16} color="var(--color-accent)" /> {room.size}</div>}
                  </div>

                  {room.description && <p style={styles.description}>{room.description.substring(0, 120)}...</p>}
                  
                  <div className="room-card-footer" style={styles.cardFooter}>
                    <Link to={`/rooms/${room.slug}`} className="btn btn-outline" style={styles.viewBtn}>
                      VIEW DETAILS
                    </Link>
                    <button className="btn btn-primary" style={styles.bookBtn} onClick={() => openBookingModal('room', room.slug)}>BOOK NOW</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {roomList.length > 1 && <p className="mobile-carousel-hint" aria-hidden="true">Swipe to explore rooms <ArrowRight size={15} /></p>}
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: { backgroundColor: 'var(--color-background)', color: 'var(--color-text)' },
  hero: {
    height: '80vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed', 
  },
  heroOverlay: {
    height: '100%',
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  heroContent: { maxWidth: '800px', padding: '0 2rem' },
  heroTag: { fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '4px', color: 'var(--color-accent)', marginBottom: '1.5rem', display: 'block' },
  heroTitle: { fontSize: 'clamp(2rem, 8vw, 4.5rem)', fontFamily: 'var(--font-heading)', marginBottom: '1.5rem', lineHeight: '1.1' },
  heroSeparator: { width: '80px', height: '2px', backgroundColor: 'var(--color-accent)', margin: '0 auto 2rem' },
  heroText: { fontSize: '1.1rem', color: 'rgba(255,255,255,0.7)', lineHeight: '1.8' },

  introSection: { padding: '6rem 0', backgroundColor: 'var(--color-surface)' },
  introFlex: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', marginBottom: '1rem' },
  sectionDesc: { fontSize: '1rem', color: 'var(--color-text-muted)', maxWidth: '500px' },
  introRight: { display: 'flex', gap: '3rem' },
  statBox: { textAlign: 'center' },
  statNum: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: 'var(--color-accent)', display: 'block' },
  statLabel: { fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.5)' },

  listSection: { padding: '4rem 0 10rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '4rem' },
  roomCard: { borderRadius: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.4s ease', backgroundColor: 'var(--color-surface-raised)' },
  roomImage: { height: '350px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  priceTag: { position: 'absolute', bottom: '1.5rem', right: '0', backgroundColor: 'var(--color-accent)', color: '#121212', padding: '1.2rem 1.8rem', textAlign: 'center', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', borderRight: 'none' },
  priceLabel: { fontSize: '0.65rem', textTransform: 'uppercase', color: '#121212', fontWeight: 700, opacity: 0.8, letterSpacing: '1px' },
  priceAmount: { fontSize: '1.8rem', fontWeight: '900', margin: '0.1rem 0', letterSpacing: '-1px' },
  priceUnit: { fontSize: '0.7rem', color: '#121212', opacity: 0.7, fontWeight: 600 },
  roomContent: { padding: '3rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' },
  roomTitle: { fontSize: '2rem', fontFamily: 'var(--font-heading)' },
  rating: { display: 'flex', gap: '3px' },
  roomSubtitle: { fontSize: '0.9rem', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '2rem' },
  divider: { height: '1px', backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: '2rem' },
  roomFeatures: { display: 'flex', gap: '2.5rem', marginBottom: '2rem' },
  feature: { display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' },
  description: { fontSize: '1rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.5)', marginBottom: '3rem' },
  cardFooter: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  viewBtn: { borderRadius: '0', padding: '1rem 0', border: '1px solid var(--color-accent)', fontWeight: '600' },
  bookBtn: { borderRadius: '0', padding: '1rem 0', fontWeight: '800' }
};

export default Rooms;
