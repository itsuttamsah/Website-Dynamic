import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { 
  Bed, Users, Square, Check, ArrowRight, ShieldCheck, 
  Wifi, Coffee, Wind, Tv, Lock, Utensils, Zap, MapPin, 
  Thermometer 
} from 'lucide-react';

const RoomDetail = () => {
  const { slug } = useParams();
  const { rooms, openBookingModal } = useHotel();
  const room = rooms[slug];

  if (!room) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h2>Room Not Found</h2>
      </div>
    );
  }

  // Expanded Icon Map for Amenities
  const iconMap = {
    'Free Wi-Fi': Wifi,
    'Wifi': Wifi,
    'Coffee': Coffee,
    'Wind': Wind,
    'Tv': Tv,
    'Lock': Lock,
    'Utensils': Utensils,
    'Zap': Zap,
    'MapPin': MapPin,
    'Thermometer': Thermometer,
    'ShieldCheck': ShieldCheck,
    'High-Speed Wi-Fi': Wifi,
    '4K Smart TV': Tv,
    '55" Smart TV': Tv,
    'Mini Bar': Coffee,
    'Nespresso Machine': Coffee,
    'Room Service': Utensils,
    '24/7 Room Service': Utensils,
    'Air Conditioning': Wind,
    'Climate Control': Thermometer,
    'City View': MapPin,
    'In-Room Safe': Lock,
    'Breakfast Included': Utensils,
    'Spa Access': Zap,
  };

  return (
    <div style={styles.page}>
      {/* Hero Section */}
      <section style={{...styles.hero, backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7)), url("${room.image}")`}}>
        <div className="container" style={styles.heroContent}>
          <h1 style={styles.heroTitle}>{room.heroText || `The ${room.title}`}</h1>
          <span style={styles.roomBadge}>{room.subtitle}</span>
        </div>
      </section>

      {/* Content Section */}
      <section style={styles.contentSection}>
        <div className="container room-detail-layout" style={styles.layout}>
          {/* Main Info */}
          <div style={styles.mainInfo}>
            <div style={styles.introHeader}>
              <h2 style={styles.sectionTitle}>{room.title} Overview</h2>
              <div className="room-detail-specs" style={styles.specs}>
                {room.capacity && <div style={styles.specItem}><Users size={20} /> {room.capacity}</div>}
                {room.size && <div style={styles.specItem}><Square size={20} /> {room.size}</div>}
                {room.bedType && <div style={styles.specItem}><Bed size={20} /> {room.bedType}</div>}
              </div>
            </div>

            <p style={styles.description}>{room.description}</p>

            <h3 style={styles.subTitle}>Room Amenities</h3>
            <div style={styles.amenityGrid}>
              {(room.amenities || []).map((item, index) => {
                // Use the icon from the room object if it exists, otherwise fallback to the map
                const Icon = iconMap[item.icon] || iconMap[item.name] || Check;
                return (
                  <div key={index} style={styles.amenityItem}>
                    <div style={styles.iconBox}>
                        <Icon size={24} color="var(--color-accent)" />
                    </div>
                    <span style={styles.amenityText}>{item.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar Booking Card */}
          <div style={styles.sidebar}>
            <div style={styles.bookingCard}>
              <div style={styles.priceHeader}>
                <span style={styles.price}>${room.price}</span>
                <span style={styles.priceUnit}>/ night</span>
              </div>
              <div style={styles.bookingFeatures}>
                <div style={styles.featItem}><Check size={16} /> Best Price Guaranteed</div>
                <div style={styles.featItem}><Check size={16} /> Free Cancellation</div>
                <div style={styles.featItem}><Check size={16} /> No Booking Fees</div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => openBookingModal('room', slug)}>Book This Room</button>
              
              <div style={styles.contactHelp}>
                <ShieldCheck size={18} />
                <span>Secure Booking Process</span>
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
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-text)',
  },
  hero: {
    height: '70vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
  },
  roomBadge: {
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.3em',
    fontSize: '0.9rem',
    marginTop: '1rem',
    display: 'block',
  },
  heroTitle: {
    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1.5rem',
  },
  heroSub: {
    fontSize: '1.2rem',
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '300',
  },
  contentSection: {
    padding: '6rem 0',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '4rem',
  },
  mainInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  introHeader: {
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    paddingBottom: '2rem',
  },
  sectionTitle: {
    fontSize: '2.5rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1.5rem',
  },
  specs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.5rem',
    color: 'var(--color-text-muted)',
  },
  specItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
  },
  description: {
    fontSize: '1.1rem',
    lineHeight: '1.8',
    color: 'var(--color-text-muted)',
  },
  subTitle: {
    fontSize: '1.6rem',
    fontFamily: 'var(--font-heading)',
    marginTop: '1rem',
    marginBottom: '1.5rem',
  },
  amenityGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
  },
  amenityItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '2rem 1.5rem',
    backgroundColor: 'var(--color-surface-raised)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.1)',
    transition: 'transform 0.3s ease',
    ':hover': {
        transform: 'translateY(-5px)',
        backgroundColor: 'rgba(255,255,255,0.05)',
    }
  },
  iconBox: {
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityText: {
    fontSize: '1rem',
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
  sidebar: {
    position: 'relative',
  },
  bookingCard: {
    position: 'sticky',
    top: '120px',
    padding: '2.5rem',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: 'var(--color-surface-raised)'
  },
  priceHeader: {
    marginBottom: '2rem',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    paddingBottom: '1.5rem',
  },
  price: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: 'var(--color-accent)',
  },
  priceUnit: {
    fontSize: '1rem',
    color: 'var(--color-text-muted)',
    marginLeft: '0.5rem',
  },
  bookingFeatures: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginBottom: '2rem',
  },
  featItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
  },
  contactHelp: {
    marginTop: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.4)',
  }
};

export default RoomDetail;
