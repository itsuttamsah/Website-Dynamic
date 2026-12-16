import React, { useState, useRef } from 'react';
import { useHotel } from '../context/HotelContext';
import AdminTableImage from './AdminTableImage';
import { Plus, Edit2, Trash2, Users, MapPin, Eye, Upload, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';

const ManageEvents = () => {
  const { events, deleteEvent, eventsHero, setEventsHero, notify, API_URL } = useHotel();

  const [heroTagline, setHeroTagline] = useState(eventsHero.tagline);
  const [heroText, setHeroText] = useState(eventsHero.text);
  const [heroDesc, setHeroDesc] = useState(eventsHero.description);
  const [introTitle, setIntroTitle] = useState(eventsHero.introTitle);
  const [introDesc, setIntroDesc] = useState(eventsHero.introDesc);
  const [heroStats, setHeroStats] = useState(eventsHero.stats || []);
  const [heroImage, setHeroImage] = useState(eventsHero.image);
  const [deleteSlug, setDeleteSlug] = useState(null); // State for custom confirm modal
  const [deleteTitle, setDeleteTitle] = useState('');

  const fileInputRef = useRef(null);

  const eventList = Object.keys(events).map(slug => ({
    slug,
    ...events[slug]
  }));

  const handleUpdateHero = () => {
    setEventsHero({
      tagline: heroTagline,
      text: heroText,
      description: heroDesc,
      introTitle,
      introDesc,
      stats: heroStats,
      image: heroImage
    });
    notify('Events branding and hero settings updated!');
  };

  const handleImageClick = () => fileInputRef.current.click();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const blob = await hotelImageToBlob(file);
        const imageUrl = await uploadImageToServer(blob, API_URL);
        setHeroImage(imageUrl);
        notify('Hero image uploaded. Click Save to apply.');
      } catch (err) {
        notify('Upload failed: ' + err.message, 'error');
      }
    }
  };

  const handleDelete = (slug, title) => {
    setDeleteSlug(slug);
    setDeleteTitle(title);
  };

  const confirmDelete = async () => {
    if (!deleteSlug) return;
    const deleted = await deleteEvent(deleteSlug);
    if (!deleted) return;
    notify(`Event category "${deleteTitle}" deleted successfully.`);
    setDeleteSlug(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Event Management</h1>
          <p style={styles.subtitle}>Manage your wedding and conference venues</p>
        </div>
        <Link to="/admin/events/add" className="btn btn-primary" style={styles.addBtn}>
          ADD NEW CATEGORY
        </Link>
      </div>

      <div style={styles.statsRow}>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statLabel}>Total Categories</span>
          <span style={styles.statValue}>{eventList.length}</span>
        </div>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statLabel}>Avg. Capacity</span>
          <span style={styles.statValue}>300+</span>
        </div>
      </div>

      <div className="glass" style={{ ...styles.heroCard, marginBottom: '2.5rem' }}>
        <div style={styles.heroCardHeader}>
          <div>
            <h3 style={styles.heroCardTitle}>Page Branding & Hero Setup</h3>
            <p style={styles.heroCardSubtitle}>Manage the cinematic backdrop and introductory content for events</p>
          </div>
          <button className="admin-hero-btn" onClick={handleUpdateHero} style={styles.heroSaveBtn}>
            Save
          </button>
        </div>

        <div style={styles.heroCardBody}>
          <div style={styles.heroGrid}>
            <div style={styles.heroTextCol}>
              <div style={styles.inputGroup}>
                <label style={styles.miniLabel}>Main Hero Title</label>
                <input
                  type="text"
                  className="admin-hero-input"
                  value={heroText}
                  onChange={(e) => setHeroText(e.target.value)}
                  placeholder="Enter hero title..."
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.miniLabel}>Intro Title</label>
                <input
                  type="text"
                  className="admin-hero-input"
                  value={introTitle}
                  onChange={(e) => setIntroTitle(e.target.value)}
                  placeholder="e.g. Plan Your Vision"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.miniLabel}>Intro Description</label>
                <input
                  type="text"
                  className="admin-hero-input"
                  value={introDesc}
                  onChange={(e) => setIntroDesc(e.target.value)}
                  placeholder="Enter intro description..."
                />
              </div>
            </div>

            <div style={styles.heroImageCol}>
              <label style={styles.miniLabel}>Hero Background Image</label>
              <div
                className="admin-hero-image-preview"
                onClick={handleImageClick}
                style={styles.heroImagePreview}
              >
                {heroImage
                  ? <img src={heroImage} alt="Hero" style={styles.heroImageImg} />
                  : <span className="cell-muted">No image selected</span>}
                <div style={styles.heroImageOverlay}>
                  <span>Change Background</span>
                </div>
              </div>
              <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} accept="image/*" />
              <p style={{ fontSize: '0.7rem', color: '#7a6535', marginTop: '0.5rem', textAlign: 'center' }}>
                Recommended size: 1920x1080px (Aspect Ratio 16:9)
              </p>
            </div>
          </div>

        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Venue Image</th>
              <th>Category Name</th>
              <th>Max Capacity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {eventList.map((event) => (
              <tr key={event.slug}>
                <td>
                  <AdminTableImage src={event.image} alt={event.title} />
                </td>
                <td>
                  <div style={{ fontWeight: 600, color: '#2c1f05' }}>{event.title}</div>
                  <div className="cell-muted">{event.subtitle}</div>
                </td>
                <td>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(188,156,34,0.12)', padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, color: '#584910' }}>
                    {event.capacity} Guests
                  </div>
                </td>
                <td>
                  <span style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'rgba(88,73,16,0.07)', color: '#584910' }}>
                    Active
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={`/admin/events/edit/${event.slug}`} className="admin-action-btn" style={{ display: 'flex', color: '#bc9c22', textDecoration: 'none', alignItems: 'center' }} title="Edit"><Edit2 size={16} /></Link>
                    <button onClick={() => handleDelete(event.slug, event.title)} className="admin-action-btn danger" title="Delete"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="admin-table-footer">Showing {eventList.length} of {eventList.length} Entries</div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {deleteSlug && (
        <div style={styles.overlay} onClick={() => setDeleteSlug(null)}>
          <div style={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={styles.alertIcon}><Trash2 size={32} /></div>
              <h3 style={{ fontSize: '1.5rem', color: '#584910', marginBottom: '1.2rem', fontFamily: 'Poppins', fontWeight: 700 }}>Confirm Deletion</h3>
              <p style={{ color: '#7a6535', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2.5rem' }}>
                Are you sure you want to delete <strong>"{deleteTitle}"</strong>? <br/>
                This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                <button onClick={() => setDeleteSlug(null)} style={styles.cancelConfirmBtn}>No, Cancel</button>
                <button onClick={confirmDelete} style={styles.deleteConfirmBtn}>Yes, Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {},
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  title: { fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#584910', marginBottom: '0.5rem' },
  subtitle: { color: '#7a6535', fontSize: '0.9rem' },
  addBtn: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', textDecoration: 'none'
  },
  miniLabel: {
    fontSize: '0.65rem', color: '#7a6535', textTransform: 'uppercase',
    letterSpacing: '0.1em', fontWeight: '700', marginBottom: '0.4rem',
    display: 'block'
  },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '3rem' },
  statCard: { padding: '2rem', borderRadius: '15px', border: '1px solid rgba(188,156,34,0.2)', background: 'rgba(255,255,255,0.65)' },
  statLabel: { display: 'block', fontSize: '0.8rem', color: '#7a6535', textTransform: 'uppercase', marginBottom: '0.5rem' },
  statValue: { fontSize: '2rem', color: '#bc9c22', fontWeight: '700' },
  table: { width: '100%', borderCollapse: 'collapse', color: '#2c1f05' },
  th: { borderBottom: '1px solid rgba(88,73,16,0.12)', textAlign: 'left' },
  tr: { borderBottom: '1px solid rgba(88,73,16,0.07)', transition: 'background 0.3s ease' },
  td: { padding: '1.5rem 1rem', verticalAlign: 'middle' },
  imgPreview: { width: '80px', height: '50px', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '4px' },
  eventName: { fontWeight: '600', fontSize: '1rem', color: '#2c1f05' },
  eventSlug: { fontSize: '0.8rem', color: '#7a6535' },
  capacityBadge: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(88,73,16,0.07)', padding: '0.4rem 0.8rem', borderRadius: '50px', fontSize: '0.85rem', color: '#584910' },
  subtitleText: { fontSize: '0.9rem', color: '#5a4520', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  actions: { display: 'flex', gap: '1rem' },
  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.3s ease' },

  // PREMIUM HERO CARD STYLES
  heroCard: {
    backgroundColor: '#FFF',
    border: '1px solid rgba(188, 156, 34, 0.2)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  heroCardHeader: {
    padding: '1.5rem 2rem',
    borderBottom: '1px solid rgba(88,73,16,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(188,156,34,0.03)',
  },
  heroCardTitle: {
    fontSize: '1.1rem',
    fontFamily: 'Poppins',
    color: '#584910',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  heroCardSubtitle: {
    fontSize: '0.8rem',
    color: '#7a6535',
    marginTop: '2px',
  },
  heroSaveBtn: {
    margin: 0,
    backgroundColor: 'rgb(188, 156, 34)',
    color: 'rgb(255 255 255)',
    padding: '0rem 2rem',
    borderRadius: '0px',
    border: 'none',
    fontWeight: '600',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    height: '34px',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  heroCardBody: {
    padding: '2rem',
  },
  heroGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '3rem',
  },
  heroTextCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  heroImageCol: {
    display: 'flex',
    flexDirection: 'column',
  },
  heroImagePreview: {
    position: 'relative',
    width: '100%',
    height: '240px',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '2px dashed rgba(188,156,34,0.3)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  heroImageImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroImageOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(44, 31, 5, 0.6)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.8rem',
    opacity: 0,
    transition: 'opacity 0.3s ease',
    color: '#FFF',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  heroDivider: {
    height: '1px',
    backgroundColor: 'rgba(88,73,16,0.1)',
    margin: '2.5rem 0',
  },
  introSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sectionHeader: {
    fontSize: '0.95rem',
    color: '#584910',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '0.5rem',
  },
  introGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
    marginTop: '0.5rem',
  },
  statInputGroup: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-end',
    padding: '1.2rem',
    backgroundColor: 'rgba(188,156,34,0.05)',
    borderRadius: '6px',
  },
  confirmModal: { 
    backgroundColor: '#FFF', 
    borderRadius: '12px', 
    width: '100%', 
    maxWidth: '400px', 
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    border: '1px solid rgba(188, 156, 34, 0.1)'
  },
  alertIcon: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    color: '#EF4444',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem'
  },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backdropFilter: 'blur(8px)' },
  cancelBtn: {
    backgroundColor: '#7e7e7e', border: 'none',
    color: 'rgb(242 239 239)', padding: '0 20px', borderRadius: '4px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  cancelConfirmBtn: {
    backgroundColor: '#7a7a7a', border: 'none',
    color: '#FFF', padding: '0 2.5rem', borderRadius: '4px',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700',
    height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  deleteConfirmBtn: {
    backgroundColor: '#ef4444', border: 'none',
    color: '#FFF', padding: '0 2.5rem', borderRadius: '4px',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700',
    height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center'
  }
};

export default ManageEvents;
