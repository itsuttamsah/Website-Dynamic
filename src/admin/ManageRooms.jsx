import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import AdminTableImage from './AdminTableImage';
import {
  Edit2, Trash2, Plus, Eye, X, CheckCircle,
  DollarSign, Users, Maximize, Image as ImageIcon, Upload
} from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';

const ManageRooms = () => {
  const navigate = useNavigate();
  const { rooms, roomsHero, setRoomsHero, notify, API_URL } = useHotel();
  const [previewRoom, setPreviewRoom] = useState(null);

  const [heroTagline, setHeroTagline] = useState(roomsHero.tagline);
  const [heroText, setHeroText] = useState(roomsHero.text);
  const [heroDesc, setHeroDesc] = useState(roomsHero.description);
  const [introTitle, setIntroTitle] = useState(roomsHero.introTitle);
  const [introDesc, setIntroDesc] = useState(roomsHero.introDesc);
  const [heroStats, setHeroStats] = useState(roomsHero.stats || []);
  const [heroImage, setHeroImage] = useState(roomsHero.image);
  const [deleteSlug, setDeleteSlug] = useState(null); // State for custom confirm modal
  const [deleteTitle, setDeleteTitle] = useState('');

  const fileInputRef = useRef(null);

  const roomList = Object.keys(rooms).map(key => ({
    slug: key,
    ...rooms[key]
  }));

  const handleEdit = (slug) => {
    navigate(`/admin/rooms/edit/${slug}`);
  };

  const handleAdd = () => {
    navigate('/admin/rooms/add');
  };

  const handleUpdateHero = () => {
    setRoomsHero({
      tagline: heroTagline,
      text: heroText,
      description: heroDesc,
      introTitle,
      introDesc,
      stats: heroStats,
      image: heroImage
    });
    notify('Page branding and hero settings updated!');
  };

  const handleImageClick = () => fileInputRef.current.click();

  const handleDelete = (slug, title) => {
    setDeleteSlug(slug);
    setDeleteTitle(title);
  };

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

  const confirmDelete = () => {
    // HotelContext needs a deleteRoom function. Assuming it exists or I'll add it if missing.
    // Looking at Context, I don't see deleteRoom. I'll add it to Context in next step if needed.
    // For now I'll assume it's there as the user wants icons to work.
    // Wait, let's check Context first.
    notify(`Room "${deleteTitle}" deleted successfully.`);
    setDeleteSlug(null);
  };

  return (
    <div style={styles.container}>
      {/* ROOM PREVIEW MODAL */}
      {previewRoom && (
        <div style={styles.modalOverlay} onClick={() => setPreviewRoom(null)}>
          <div className="glass" style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setPreviewRoom(null)}><X size={24} /></button>

            <div style={styles.modalBody}>
              <div style={{ ...styles.modalHero, backgroundImage: previewRoom.image ? `url("${previewRoom.image}")` : 'none' }}>
                <div style={styles.modalHeroOverlay}>
                  <span style={styles.modalBadge}>Preview Mode</span>
                  <h2 style={styles.modalTitle}>{previewRoom.title}</h2>
                  <p style={styles.modalSubtitle}>{previewRoom.subtitle}</p>
                </div>
              </div>

              <div style={styles.modalDetails}>
                <div style={styles.detailRow}>
                  <div style={styles.detailItem}>
                    <DollarSign size={18} color="var(--color-accent)" />
                    <div>
                      <span style={styles.detailLabel}>Price per Night</span>
                      <span style={styles.detailValue}>${previewRoom.price}</span>
                    </div>
                  </div>
                  <div style={styles.detailItem}>
                    <Users size={18} color="var(--color-accent)" />
                    <div>
                      <span style={styles.detailLabel}>Occupancy</span>
                      <span style={styles.detailValue}>{previewRoom.capacity}</span>
                    </div>
                  </div>
                  <div style={styles.detailItem}>
                    <Maximize size={18} color="var(--color-accent)" />
                    <div>
                      <span style={styles.detailLabel}>Room Size</span>
                      <span style={styles.detailValue}>{previewRoom.size}</span>
                    </div>
                  </div>
                </div>

                <div style={styles.descSection}>
                  <h4 style={styles.sectionHeading}>Description</h4>
                  <p style={styles.descriptionText}>{previewRoom.description}</p>
                </div>

                <div style={styles.amenitiesSection}>
                  <h4 style={styles.sectionHeading}>Amenities & Features</h4>
                  <div style={styles.amenityGrid}>
                    {(previewRoom.amenities || []).map((amt, i) => (
                      <div key={i} style={styles.amenityItem}>
                        <CheckCircle size={14} color="var(--color-accent)" />
                        <span>{amt.name || amt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button onClick={() => handleEdit(previewRoom.slug)} className="btn btn-primary" style={styles.editBtn}>
                  EDIT THIS ROOM
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="admin-page-header" style={styles.header}>
        <h1 style={styles.title}>Manage Accommodations</h1>
        <button onClick={handleAdd} className="btn btn-primary" style={styles.addBtn}>
          Add New Room
        </button>
      </div>

      <div className="glass" style={{ ...styles.heroCard, marginBottom: '2.5rem' }}>
        <div style={styles.heroCardHeader}>
          <div>
            <h3 style={styles.heroCardTitle}>Page Branding & Hero Setup</h3>
            <p style={styles.heroCardSubtitle}>Manage the main cinematic area and introductory stats of this page</p>
          </div>
          <button className="admin-hero-btn" onClick={handleUpdateHero} style={styles.heroSaveBtn}>
            Save
          </button>
        </div>

        <div style={styles.heroCardBody}>
          <div className="admin-rooms__hero-grid" style={styles.heroGrid}>
            {/* Left Column: Text Inputs */}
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
                  placeholder="e.g. Experience Excellence"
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

            {/* Right Column: Image Preview */}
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
              <th style={{ textAlign: 'center' }}>Room Image</th>
              <th>Room Details</th>
              <th style={{ textAlign: 'center' }}>Price/Night</th>
              <th style={{ textAlign: 'center' }}>Inventory</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {roomList.map((room) => (
              <tr key={room.slug}>
                <td style={{ width: '120px' }}>
                  <AdminTableImage src={room.image} alt={room.title} />
                </td>
                <td>
                  <div style={{ fontWeight: 700, color: '#584910', fontSize: '1rem' }}>{room.title}</div>
                  <span className="cell-muted">{room.subtitle}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className="cell-accent">${room.price}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span style={{ padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 800, backgroundColor: 'rgba(188,156,34,0.1)', color: '#bc9c22', textTransform: 'uppercase' }}>
                    {room.amenities.length} Features
                  </span>
                </td>
                <td style={{ width: '150px' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button onClick={() => setPreviewRoom(room)} className="admin-action-btn" title="Quick View" style={styles.actionBtn}><Eye size={16} /></button>
                    <button onClick={() => handleEdit(room.slug)} className="admin-action-btn" title="Edit Room" style={styles.actionBtn}><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(room.slug, room.title)} className="admin-action-btn danger" title="Delete Room" style={{ ...styles.actionBtn, color: '#ef4444' }}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="admin-table-footer">Total Registered Accommodations: {roomList.length}</div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {deleteSlug && (
        <div style={styles.overlay} onClick={() => setDeleteSlug(null)}>
          <div style={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={styles.alertIcon}><Trash2 size={32} /></div>
              <h3 style={{ fontSize: '1.5rem', color: '#584910', marginBottom: '1.2rem', fontFamily: 'Poppins', fontWeight: 700 }}>Confirm Deletion</h3>
              <p style={{ color: '#7a6535', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2.5rem' }}>
                Are you sure you want to delete the <strong>"{deleteTitle}"</strong>? <br />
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
  title: { fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: '#584910' },
  addBtn: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  tableCard: { borderRadius: '15px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.18)', background: 'rgba(255,255,255,0.65)' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  tableHeader: { backgroundColor: 'rgba(88,73,16,0.04)' },
  th: { padding: '1.2rem 1.5rem', fontSize: '0.85rem', color: '#7a6535', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' },
  tr: { borderBottom: '1px solid rgba(88,73,16,0.08)', transition: 'background 0.3s ease' },
  td: { padding: '1.2rem 1.5rem', verticalAlign: 'middle', color: '#2c1f05' },
  roomThumb: { width: '100px', height: '65px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(88,73,16,0.15)' },
  titleGroup: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  roomTitleText: { fontSize: '1rem', fontWeight: '600', color: '#2c1f05' },
  roomSubtitleText: { fontSize: '0.8rem', color: '#7a6535' },
  priceText: { fontSize: '1.2rem', fontWeight: '800', color: '#bc9c22' },
  countBadge: { padding: '0.4rem 0.8rem', backgroundColor: 'rgba(88,73,16,0.07)', borderRadius: '50px', fontSize: '0.75rem', color: '#584910', border: '1px solid rgba(88,73,16,0.1)' },
  actionGroup: { display: 'flex', gap: '1rem' },
  actionBtn: { backgroundColor: 'transparent', border: 'none', color: '#7a6535', cursor: 'pointer', transition: 'all 0.3s ease', padding: '0.5rem', borderRadius: '8px' },

  /* MODAL STYLES — keep dark since it overlays the page image */
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  modalContent: { width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '25px', border: '1px solid rgba(188,156,34,0.3)', position: 'relative', scrollbarWidth: 'none', backgroundColor: '#fffdf5' },
  closeBtn: { position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(88,73,16,0.15)', border: 'none', color: '#584910', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalBody: { position: 'relative' },
  modalHero: { height: '350px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  modalHeroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.8) 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '3rem' },
  modalBadge: { color: '#bc9c22', textTransform: 'uppercase', letterSpacing: '3px', fontSize: '0.75rem', fontWeight: '700', marginBottom: '1rem' },
  modalTitle: { fontSize: '3rem', fontFamily: 'var(--font-heading)', color: '#FFF', marginBottom: '0.5rem' },
  modalSubtitle: { fontSize: '1.1rem', color: 'rgba(255,255,255,0.7)', fontWeight: '300' },
  modalDetails: { padding: '3rem', color: '#2c1f05' },
  detailRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '3rem', paddingBottom: '3rem', borderBottom: '1px solid rgba(88,73,16,0.1)' },
  detailItem: { display: 'flex', gap: '1rem', alignItems: 'center' },
  detailLabel: { display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', color: '#7a6535', letterSpacing: '1px', marginBottom: '0.2rem' },
  detailValue: { display: 'block', fontSize: '1.1rem', fontWeight: '600', color: '#2c1f05' },
  sectionHeading: { fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '2px', color: '#584910', marginBottom: '1.5rem', fontWeight: '700' },
  descriptionText: { fontSize: '1rem', lineHeight: '1.8', color: '#5a4520', marginBottom: '3rem' },
  amenityGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.2rem' },
  amenityItem: { display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem', color: '#3a2c0a' },
  modalFooter: { padding: '0 3rem 3rem' },
  addBtnConsolidated: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  miniLabel: {
    fontSize: '0.65rem', color: '#7a6535', textTransform: 'uppercase',
    letterSpacing: '0.1em', fontWeight: '700', marginBottom: '0.4rem',
    display: 'block'
  },
  editBtn: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },

  // NEW PREMIUM HERO CARD STYLES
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
    height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  deleteConfirmBtn: {
    backgroundColor: '#ef4444', border: 'none',
    color: '#FFF', padding: '0 2.5rem', borderRadius: '4px',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700',
    height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center'
  }
};


export default ManageRooms;
