import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Image as ImageIcon, Info } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';
import RichTextEditor from './RichTextEditor';


const S = {
  root: { maxWidth: '1400px', margin: '0 auto', padding: '15px 20px' },
  header: { marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--admin-border)', paddingBottom: '1.5rem' },
  headerTitle: { display: 'flex', alignItems: 'center', gap: '1.5rem' },
  backBtn: { backgroundColor: 'var(--admin-cream)', border: '1px solid var(--admin-card-border)', color: 'var(--admin-primary)', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', display: 'flex' },
  
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 350px', gap: '3rem', alignItems: 'start' },
  card: {},
  cardBody: { padding: '0' },
  
  inputRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '10px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '10px' },
  label: { fontSize: '13px', color: 'var(--admin-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '700' },
  
  checkboxGroup: { display: 'flex', gap: '2.5rem', marginTop: '0.5rem' },
  checkboxItem: { display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' },
  checkbox: { width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--admin-secondary)' },
  
  imageArea: { textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  imagePreview: { 
    width: '100%', height: '200px', borderRadius: '12px', border: '1px solid var(--admin-card-border)',
    backgroundColor: 'rgba(188, 156, 34, 0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', position: 'relative'
  },
  
  footerActions: {
    marginTop: '3.5rem', padding: '2.5rem 0',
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

const BannerEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { promoBanners, setPromoBanners, notify, API_URL } = useHotel();

  const fileInputRef = useRef(null);

  const initialData = {
    id: Date.now(),
    title: '',
    orderNo: 0,
    description: '',
    link: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    displayEachTime: true,
    forOnlineRegistration: false,
    image: '',
    active: true,
    type: 'modal'
  };

  const [formData, setFormData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    if (id) {
      const existing = promoBanners.find(b => b.id.toString() === id);
      if (existing) setFormData({ ...initialData, ...existing, type: 'modal' });
    }
  }, [id, promoBanners]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        setFormData({ ...formData, image: url });
        notify('Banner graphic uploaded');
      } catch (err) {
        notify('Upload failed: ' + err.message, 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };


  const handleReset = () => {
    if (id) {
      const existing = promoBanners.find(b => b.id.toString() === id);
      if (existing) setFormData({ ...initialData, ...existing, type: 'modal' });
    } else {
      setFormData(initialData);
    }
  };

  const handleSave = () => {
    if (!formData.title || !formData.startDate || !formData.endDate) {
      notify('Please fill all required fields (*)', 'error');
      return;
    }

    if (id) {
      setPromoBanners(prev => prev.map(b => b.id.toString() === id ? formData : b));
      notify('Banner updated successfully!');
    } else {
      setPromoBanners(prev => [...prev, formData]);
      notify('New banner published successfully!');
    }
    navigate('/admin/banner');
  };

  return (
    <div className="admin-root" style={S.root}>


      <div style={S.formGrid}>
        {/* MAIN FORM */}
        <div style={S.card}>
          <div style={S.cardBody}>
            <div style={S.inputRow}>
              <div style={{ flex: 3 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Title <span style={{ color: '#ef4444' }}>*</span></label>
                  <input 
                    className="admin-hero-input"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Order No.</label>
                  <input 
                    type="number"
                    className="admin-hero-input"
                    value={formData.orderNo}
                    onChange={e => setFormData({ ...formData, orderNo: parseInt(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <div style={S.formGroup}>
              <label style={S.label}>Description</label>
              <RichTextEditor
                value={formData.description}
                onChange={description => setFormData({ ...formData, description })}
                height={250}
                placeholder="Add the information you want to share in this banner..."
              />
            </div>

            <div style={S.inputRow}>
              <div style={S.formGroup}>
                <label style={S.label}>Published On <span style={{ color: '#ef4444' }}>*</span></label>
                <input 
                  type="date"
                  className="admin-hero-input"
                  style={{ cursor: 'pointer' }}
                  value={formData.startDate}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Valid Upto <span style={{ color: '#ef4444' }}>*</span></label>
                <input 
                  type="date"
                  className="admin-hero-input"
                  style={{ cursor: 'pointer' }}
                  value={formData.endDate}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <div style={S.checkboxGroup}>
                <label style={S.checkboxItem}>
                  <input 
                    type="checkbox" 
                    style={S.checkbox}
                    checked={formData.displayEachTime}
                    onChange={e => setFormData({ ...formData, displayEachTime: e.target.checked })}
                  />
                  <span style={{ fontSize: '14px', color: 'var(--admin-text-muted)' }}>Display Each Time</span>
                </label>
                <label style={S.checkboxItem}>
                  <input 
                    type="checkbox" 
                    style={S.checkbox}
                    checked={formData.forOnlineRegistration}
                    onChange={e => setFormData({ ...formData, forOnlineRegistration: e.target.checked })}
                  />
                  <span style={{ fontSize: '14px', color: 'var(--admin-text-muted)' }}>For Online Registration</span>
                </label>
              </div>
            </div>

            <div style={S.footerActions}>
              <button onClick={() => navigate('/admin/banner')} style={S.btnList}>Back To List</button>
              <button onClick={handleReset} style={S.btnReset}>Reset</button>
              <button onClick={handleSave} style={S.btnSave}>Save</button>
            </div>
          </div>
        </div>

        {/* IMAGE SIDEBAR */}
        <div style={S.imageArea}>
          <div style={{ ...S.card }}>
            <label style={{ ...S.label, marginBottom: '1.5rem', display: 'block' }}>Banner Graphic</label>
            <div style={S.imagePreview}>
              {formData.image ? (
                <img src={formData.image} alt="Banner" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <ImageIcon size={48} color="var(--admin-card-border)" />
              )}
            </div>
            <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} />
            <button 
              onClick={() => fileInputRef.current.click()} 
              className="btn-primary" 
              style={{ width: '100%', backgroundColor: 'transparent', border: '1px solid var(--admin-secondary)', color: 'var(--admin-secondary)', marginTop: '1.5rem', height: '42px' }}
            >
              {isLoading ? 'Uploading...' : 'Upload Image'} <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>

            </button>
            {formData.image && (
              <button 
                onClick={() => setFormData({ ...formData, image: '' })}
                style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer', marginTop: '0.8rem' }}
              >
                remove current image
              </button>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '0.8rem', padding: '1.5rem', backgroundColor: 'rgba(88,73,16,0.03)', borderRadius: '12px', color: 'var(--admin-text-muted)', fontSize: '0.8rem', lineHeight: '1.5' }}>
            <Info size={24} color="var(--admin-secondary)" style={{ flexShrink: 0 }} />
            <p>Ensure the banner image is clear and optimized for web. Supported formats: JPG, PNG, WEBP.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerEditor;
