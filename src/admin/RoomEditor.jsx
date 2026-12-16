import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import {
  Plus, X, Upload, Wifi, Coffee, Wind, Tv, Lock,
  Utensils, Zap, MapPin, Thermometer, ShieldCheck,
  Users, Square, Bed, Save, RefreshCw, ArrowLeft, Trash2
} from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const RoomEditor = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { rooms, updateRoom, addRoom, notify, API_URL } = useHotel();

  const isEdit = !!slug;

  const initialData = {
    title: '',
    subtitle: '',
    price: '',
    description: '',
    image: '',
    heroText: '',
    heroSubText: '',
    capacity: '',
    size: '',
    bedType: '',
    amenities: []
  };

  const [formData, setFormData] = useState(initialData);
  const [newAmenity, setNewAmenity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('Wifi');


  const availableIcons = [
    { name: 'Wifi', Icon: Wifi },
    { name: 'Coffee', Icon: Coffee },
    { name: 'Wind', Icon: Wind },
    { name: 'Tv', Icon: Tv },
    { name: 'Lock', Icon: Lock },
    { name: 'Utensils', Icon: Utensils },
    { name: 'Zap', Icon: Zap },
    { name: 'MapPin', Icon: MapPin },
    { name: 'Thermometer', Icon: Thermometer },
    { name: 'ShieldCheck', Icon: ShieldCheck },
  ];

  useEffect(() => {
    if (isEdit && rooms[slug]) {
      const room = rooms[slug];
      setFormData({
        ...initialData,
        ...room,
        heroText: room.heroText || '',
        heroSubText: room.heroSubText || room.introDesc || '',
        capacity: room.capacity || '',
        size: room.size || '',
        bedType: room.bedType || '',
      });
    }
  }, [slug, isEdit, rooms]);

  const handleSave = async () => {
    if (isLoading) return;
    if (!formData.title.trim()) {
      notify('Room title is required.', 'error');
      return;
    }

    const newSlug = formData.title.trim().toLowerCase().replace(/\s+/g, '-');
    const saved = isEdit
      ? await updateRoom(slug, formData)
      : await addRoom(newSlug, formData);
    if (!saved) return;

    notify(`Room ${isEdit ? 'updated' : 'added'} successfully!`);
    navigate('/admin/rooms');
  };

  const handleReset = () => {
    if (isEdit && rooms[slug]) {
      setFormData(rooms[slug]);
    } else {
      setFormData(initialData);
    }
  };

  const addAmenity = () => {
    if (newAmenity.trim()) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, { name: newAmenity.trim(), icon: selectedIcon }]
      });
      setNewAmenity('');
    }
  };

  const removeAmenity = (index) => {
    const updated = formData.amenities.filter((_, i) => i !== index);
    setFormData({ ...formData, amenities: updated });
  };

  const fileInputRef = useRef(null);

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        // 1. Compress to Blob
        const blob = await hotelImageToBlob(file);
        // 2. Upload to Server
        const imageUrl = await uploadImageToServer(blob, API_URL);
        // 3. Update State with Server URL
        setFormData({ ...formData, image: imageUrl });
        notify("Image uploaded successfully!");
      } catch (err) {
        console.error("Image upload failed", err);
        notify("Failed to upload image: " + err.message, "error");
      } finally {
        setIsLoading(false);
      }
    }
  };


  return (
    <div style={styles.container}>


      <div style={styles.editorContent}>
        {/* HERO SECTION CONFIGURATION CARD */}
        <div className="glass" style={{ ...styles.heroCard, marginBottom: '2.5rem' }}>
          <div style={styles.heroCardHeader}>
            <div>
              <h3 style={styles.heroCardTitle}>Page Branding & Hero Setup</h3>
              <p style={styles.heroCardSubtitle}>Manage the cinematic backdrop and introductory text for this room</p>
            </div>
          </div>

          <div style={styles.heroCardBody}>
            <div style={styles.heroGrid}>
              <div style={styles.heroTextCol}>
                <div style={styles.inputGroup}>
                  <label style={styles.miniLabel}>Main Hero Title</label>
                  <input
                    type="text"
                    className="admin-hero-input"
                    value={formData.heroText}
                    onChange={(e) => setFormData({ ...formData, heroText: e.target.value })}
                    placeholder="Enter hero title..."
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.miniLabel}>Hero Sub Title</label>
                  <input
                    type="text"
                    className="admin-hero-input"
                    value={formData.heroSubText || ''}
                    onChange={(e) => setFormData({ ...formData, heroSubText: e.target.value })}
                    placeholder="Enter short tagline..."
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
                  <img src={formData.image || '/placeholder.jpg'} alt="Hero" style={styles.heroImageImg} />
                  <div style={styles.heroImageOverlay}>
                    <span>{isLoading ? 'Uploading...' : 'Change Background'}</span>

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

        {/* ROOM DETAILS SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Room Details</h3>
            <p style={styles.cardSubtitle}>General information and pricing</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Room Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Subtitle / Tagline</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Price per Night ($)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Capacity</label>
                <input
                  type="text"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Room Size</label>
                <input
                  type="text"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Bed Type</label>
                <input
                  type="text"
                  value={formData.bedType}
                  onChange={(e) => setFormData({ ...formData, bedType: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                <label style={styles.label}>Full Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  placeholder="Describe the room experience..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* AMENITIES MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Manage Amenities</h3>
            <p style={styles.cardSubtitle}>Add or remove features for this room</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  placeholder="Enter amenity (e.g. Jacuzzi Tub)"
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  style={styles.input}
                />
                <button onClick={addAmenity} style={styles.btnAddAmenity}>
                  Add Amenity
                </button>
              </div>

              <div>
                <label style={{ ...styles.label, marginBottom: '0.8rem', display: 'block' }}>Select Icon</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                  {availableIcons.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => setSelectedIcon(item.name)}
                      style={{
                        ...styles.iconOption,
                        backgroundColor: selectedIcon === item.name ? '#bc9c22' : 'rgba(255,255,255,0.8)',
                        color: selectedIcon === item.name ? '#2c1f05' : '#7a6535',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 0.8rem',
                        border: '1px solid rgba(188,156,34,0.2)',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      <item.Icon size={18} />
                      <span style={{ fontSize: '0.7rem' }}>{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={styles.amenityGrid}>
              {formData.amenities.map((amenity, index) => {
                const IconObj = availableIcons.find(i => i.name === amenity.icon) || { Icon: Wifi };
                return (
                  <div key={index} style={styles.amenityChip}>
                    <IconObj.Icon size={14} style={{ marginRight: '8px' }} />
                    <span>{amenity.name}</span>
                    <button onClick={() => removeAmenity(index)} style={styles.removeChip}>
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
              {formData.amenities.length === 0 && (
                <p style={{ color: '#7a6535', fontSize: '0.9rem' }}>No amenities added yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM BUTTONS */}
        <div style={styles.footerActions}>
          <button onClick={() => navigate('/admin/rooms')} style={styles.btnList}>
            Back To List
          </button>
          <button onClick={handleReset} style={styles.btnReset}>
            Reset
          </button>
          <button onClick={handleSave} style={styles.btnSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' },
  title: { fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: '#584910' },
  subtitle: { color: '#7a6535', fontSize: '0.9rem', marginTop: '0.5rem' },
  editorContent: { maxWidth: '1200px', margin: '0 auto' },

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

  card: {
    backgroundColor: '#FFF',
    border: '1px solid rgba(188, 156, 34, 0.2)',
    borderRadius: '4px',
    overflow: 'hidden',
    boxShadow: 'none',
  },
  cardHeader: { padding: '1.5rem', borderBottom: '1px solid rgba(88,73,16,0.1)' },
  cardTitle: { fontSize: '1.1rem', fontFamily: 'Poppins', color: '#584910', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' },
  cardSubtitle: { fontSize: '0.85rem', color: '#7a6535', marginTop: '4px' },
  cardBody: { padding: '2rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  label: { 
    fontSize: '13px', 
    color: 'rgb(122, 101, 53)', 
    textTransform: 'uppercase', 
    letterSpacing: '0.1em', 
    fontWeight: '700',
    marginBottom: '0.4rem'
  },
  miniLabel: { 
    fontSize: '13px', 
    color: 'rgb(122, 101, 53)', 
    textTransform: 'uppercase', 
    letterSpacing: '0.1em', 
    fontWeight: '700', 
    marginBottom: '0.4rem' 
  },
  input: {
    width: '100%', padding: '8px 12px',
    backgroundColor: '#FFFFFF',
    border: '1px solid rgba(188, 156, 34, 0.3)',
    color: '#2c1f05', borderRadius: '4px', fontSize: '14px',
    fontFamily: "'Poppins', sans-serif",
    outline: 'none',
    transition: 'all 0.3s ease',
    height: 'auto',
  },
  textarea: {
    width: '100%', padding: '12px',
    backgroundColor: '#FFFFFF',
    border: '1px solid rgba(188, 156, 34, 0.3)',
    color: '#2c1f05', borderRadius: '4px', fontSize: '14px',
    fontFamily: "'Poppins', sans-serif",
    minHeight: '150px', resize: 'vertical',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  amenityGrid: { display: 'flex', flexWrap: 'wrap', gap: '1rem' },
  amenityChip: {
    display: 'flex', alignItems: 'center',
    padding: '0.5rem 1rem', backgroundColor: '#f4ebd0',
    border: '1px solid rgba(188,156,34,0.3)',
    borderRadius: '20px', fontSize: '0.85rem', color: '#584910',
  },
  removeChip: {
    marginLeft: '0.8rem', background: 'none', border: 'none',
    color: '#bc9c22', cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  btnAddAmenity: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  footerActions: {
    marginTop: '3.5rem', padding: '2.5rem 0',
    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem',
    borderTop: '1px solid rgba(88,73,16,0.1)',
  },
  leftActions: {},
  rightActions: { display: 'flex', gap: '1.5rem' },
  btnList: {
    backgroundColor: '#ff9b00', border: 'none',
    color: 'rgb(252 251 246)', padding: '0 18px', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  btnReset: {
    backgroundColor: '#7e7e7e', border: 'none',
    color: 'rgb(242 239 239)', padding: '0 20px', borderRadius: '0',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  btnSave: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
  }
};

export default RoomEditor;
