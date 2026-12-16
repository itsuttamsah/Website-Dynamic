import React from 'react';
import { MapPin, Navigation, Train, Plane, Car } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const Location = () => {
  const { locationSettings } = useHotel();
  const { title, subtitle, introTitle, introDesc, landmarks, mapEmbedUrl } = locationSettings;

  const ICON_MAP = {
    MapPin: MapPin,
    Plane: Plane,
    Train: Train,
    Car: Car
  };

  return (
    <div style={styles.page}>
      <section className="container" style={styles.header}>
        <p style={styles.subtitle}>{subtitle}</p>
        <h1 style={styles.title}>{title}</h1>
      </section>

      <section className="container" style={styles.contentGrid}>
        <div style={styles.infoCol}>
          <h2 style={styles.sectionTitle}>{introTitle}</h2>
          <p style={styles.description}>{introDesc}</p>

          <div style={styles.landmarkGrid}>
            {landmarks.map((mark, i) => {
              const Icon = ICON_MAP[mark.type] || MapPin;
              return (
                <div key={i} style={styles.landmark}>
                  <Icon size={24} color="var(--color-accent)" />
                  <div>
                    <h4 style={styles.markName}>{mark.name}</h4>
                    <p style={styles.markDistance}>{mark.distance}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="btn btn-primary" style={{ marginTop: '2rem' }}>
            <Navigation size={18} style={{ marginRight: '0.8rem' }} />
            Get Directions
          </button>
        </div>

        <div style={styles.mapCol}>
            {mapEmbedUrl ? (
              <div style={{ width: '100%', height: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                <iframe 
                  src={mapEmbedUrl} 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            ) : (
              <div className="glass" style={styles.mapPlaceholder}>
                  <MapPin size={48} color="var(--color-accent)" style={{ marginBottom: '1rem' }} />
                  <h3>Interactive Map</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Configure Map URL in Admin</p>
              </div>
            )}
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    paddingTop: '120px',
    paddingBottom: '5rem',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '4rem',
  },
  subtitle: {
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.2em',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  title: {
    fontSize: 'clamp(2rem, 8vw, 3.5rem)',
    fontFamily: 'var(--font-heading)',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
    gap: 'clamp(2rem, 6vw, 6rem)',
    minWidth: 0,
    alignItems: 'center',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  sectionTitle: {
    fontSize: '2.5rem',
    fontFamily: 'var(--font-heading)',
  },
  description: {
    fontSize: '1.1rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.8',
  },
  landmarkGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
    gap: '2rem',
    marginTop: '1rem',
  },
  landmark: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
  },
  markName: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '0.2rem',
  },
  markDistance: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
  },
  mapCol: {
    width: '100%',
    height: 'clamp(300px, 42vw, 500px)',
  },
  mapPlaceholder: {
    width: '100%',
    height: '100%',
    border: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  }
};

export default Location;
