import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { ArrowLeft, Save, Upload, Eye } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const SliderEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { slider, addSliderItem, updateSliderItem, notify, API_URL } = useHotel();

  const fileInputRef = useRef(null);

  const initialData = {
    title: '',
    subtitle: '',
    image: '',
    buttonText: '',
    buttonLink: '/rooms',
    status: 'active'
  };

  const [formData, setFormData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    if (id) {
      const existing = slider.find(s => s.id.toString() === id);
      if (existing) setFormData(existing);
    }
  }, [id, slider]);

  const handleReset = () => {
    if (id) {
      const existing = slider.find(s => s.id.toString() === id);
      if (existing) setFormData(existing);
    } else {
      setFormData(initialData);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        setFormData({ ...formData, image: url });
        notify('Hero image uploaded successfully');
      } catch (err) {
        notify('Upload failed: ' + err.message, 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };


  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.image) {
      notify('Title and Background Image are required', 'error');
      return;
    }

    if (id) {
      updateSliderItem(parseInt(id), formData);
      notify('Slider sequence updated successfully!');
    } else {
      addSliderItem(formData);
      notify('New cinematic slide created!');
    }
    navigate('/admin/slider');
  };

  return (
    <div className="admin-root" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={S.header}>
        <div>
          <h1 style={{ margin: 0, color: 'var(--admin-text)' }}>{id ? 'Edit Hero Sequence' : 'Create New Sequence'}</h1>
          <p style={S.subtitle}>{id ? 'Refining the homepage cinematic experience' : 'Adding a new high-impact transition to the main page'}</p>
        </div>
      </div>

      <div style={S.grid}>
        {/* FORM SECTION */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="admin-card" style={{ marginBottom: '2.5rem' }}>
            <div style={S.cardHeader}>
              <h3 style={S.cardTitle}>Cinematic Content Configuration</h3>
            </div>
            <div style={S.cardBody}>
              <div style={S.formGroup}>
                <label style={S.label}>Main Hero Heading</label>
                <input 
                  required 
                  className="admin-hero-input"
                  value={formData.title} 
                  onChange={e => setFormData({ ...formData, title: e.target.value })} 
                  placeholder="Enter slide title" 
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Introductory Subtitle</label>
                <textarea 
                  className="admin-hero-input"
                  value={formData.subtitle} 
                  onChange={e => setFormData({ ...formData, subtitle: e.target.value })} 
                  placeholder="Enter slide description" 
                />
              </div>
              
              <div style={S.inputRow}>
                <div style={S.formGroup}>
                  <label style={S.label}>CTA Button Label</label>
                  <input 
                    className="admin-hero-input"
                    value={formData.buttonText} 
                    onChange={e => setFormData({ ...formData, buttonText: e.target.value })} 
                  />
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Navigation Link (Route)</label>
                  <select 
                    className="admin-hero-input"
                    value={formData.buttonLink} 
                    onChange={e => setFormData({ ...formData, buttonLink: e.target.value })} 
                  >
                    <option value="/rooms">Rooms</option>
                    <option value="/dining">Restaurant/Dining</option>
                    <option value="/events">Events</option>
                    <option value="/gallery">Gallery</option>
                    <option value="/contact">Contact</option>
                  </select>
                </div>
              </div>

                <div style={S.formGroup}>
                  <label style={S.label}>Visibility State</label>
                  <select 
                    className="admin-hero-input"
                    value={formData.status} 
                    onChange={e => setFormData({ ...formData, status: e.target.value })} 
                    style={{ fontWeight: 600, color: 'var(--admin-primary)' }}
                  >
                    <option value="active">Active (Visible to Guests)</option>
                    <option value="inactive">Inactive (Hidden/Draft)</option>
                  </select>
                </div>

                <div style={S.footerActions}>
                  <button onClick={() => navigate('/admin/slider')} style={S.btnList}>Back To List</button>
                  <button onClick={handleReset} style={S.btnReset}>Reset</button>
                  <button onClick={handleSave} style={S.btnSave}>Save</button>
                </div>
            </div>
          </div>

          <div className="admin-card">
            <div style={S.cardHeader}>
              <h3 style={S.cardTitle}>Background Imagery</h3>
            </div>
            <div style={S.cardBody}>
              {formData.image && (
                <div style={{ marginBottom: '1.5rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <img src={formData.image} alt="Preview" style={{ width: '100%', height: '150px', objectFit: 'cover', display: 'block' }} />
                </div>
              )}
              <div 
                style={S.uploadArea}
                onClick={() => fileInputRef.current.click()}
              >
                <Upload size={32} color="var(--admin-secondary)" style={{ opacity: 0.6 }} />
                <div style={S.uploadText}>{isLoading ? 'Processing...' : 'Click to Upload Local Asset'}</div>

                <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} />
              </div>
            </div>
          </div>
        </div>

        {/* PREVIEW SECTION */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div className="admin-card">
            <div style={S.cardHeader}>
              <h3 style={S.cardTitle}>Live Homepage Preview</h3>
            </div>
            <div style={{ ...S.cardBody, backgroundColor: '#000', borderRadius: '0 0 20px 20px' }}>
              <div style={{ ...S.previewBox, backgroundImage: `url(${formData.image})` }}>
                <div style={S.previewOverlay}>
                  <span style={S.previewSub}>{formData.subtitle || 'Your Subtitle'}</span>
                  <h2 style={S.previewMain}>{formData.title || 'Your Cinematic Heading'}</h2>
                  {formData.buttonText && <div style={S.previewBtn}>{formData.buttonText}</div>}
                </div>
              </div>
              <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'rgba(188, 156, 34, 0.05)', borderRadius: '12px', border: '1px solid rgba(188, 156, 34, 0.1)' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', color: 'var(--admin-secondary)' }}>
                  <Eye size={18} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Visual Fidelity Check</span>
                </div>
                <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.8rem', marginTop: '0.8rem', lineHeight: '1.6' }}>
                  The preview above reflects the high-contrast luxury aesthetic of our homepage. 
                  Ensure titles are concise and imagery has a focal point suitable for wide screens.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const S = {
  header: { marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--admin-border)', paddingBottom: '1.5rem' },
  headerTitle: { display: 'flex', alignItems: 'center', gap: '1.5rem' },
  backBtn: { backgroundColor: '#fdfbf2', border: '1px solid var(--admin-card-border)', color: 'var(--admin-primary)', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', display: 'flex' },
  subtitle: { color: 'var(--admin-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' },
  
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' },
  cardHeader: { 
    padding: '1.5rem 2.5rem', backgroundColor: 'rgba(188, 156, 34, 0.04)', 
    borderBottom: '1px solid var(--admin-card-border)' 
  },
  cardTitle: { 
    margin: 0, fontSize: '0.85rem', color: 'var(--admin-text-muted)', 
    fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px' 
  },
  cardBody: { padding: '2.5rem' },
  
  previewBox: { 
    height: '400px', borderRadius: '12px', backgroundSize: 'cover', backgroundPosition: 'center',
    position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(188,156,34,0.15)', backgroundColor: '#000'
  },
  previewOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' },
  previewSub: { color: 'var(--admin-secondary)', textTransform: 'uppercase', letterSpacing: '6px', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1.5rem' },
  previewMain: { color: '#fff', margin: 0, fontSize: '3rem', fontWeight: 300, fontFamily: 'var(--font-heading)', lineHeight: '1.2', textShadow: '0 10px 30px rgba(0,0,0,0.5)' },
  previewBtn: { marginTop: '2.5rem', alignSelf: 'center', padding: '1rem 2.5rem', backgroundColor: 'var(--admin-secondary)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, borderRadius: '2px', textTransform: 'uppercase', letterSpacing: '2px' },

  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.8rem' },
  label: { fontSize: '13px', color: 'var(--admin-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '700' },
  
  uploadArea: {
    padding: '2rem', border: '2px dashed var(--admin-card-border)', borderRadius: '12px',
    backgroundColor: 'rgba(188, 156, 34, 0.03)', textAlign: 'center', cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  uploadText: { color: 'var(--admin-secondary)', fontWeight: 700, fontSize: '0.9rem', marginTop: '0.5rem' },
  inputRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  
  footerActions: {
    marginTop: '3.5rem', padding: '2.5rem 0 0 0',
    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem',
    borderTop: '1px solid var(--admin-border)',
  },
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
    display: 'flex', alignItems: 'center', gap: '0.6rem'
  }
};

export default SliderEditor;
