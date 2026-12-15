import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Image, Layout } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const ManageHeader = () => {
  const { headerSettings, updateHeaderSettings, notify, API_URL } = useHotel();
  const [formData, setFormData] = useState(headerSettings);
  const [isLoading, setIsLoading] = useState(false);


  const handleReset = () => {
    setFormData(headerSettings);
    notify('Changes have been reset.', 'success');
  };

  const handleSave = () => {
    updateHeaderSettings(formData);
    notify('Header settings saved successfully!');
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        setFormData({ ...formData, [field]: url });
        notify('Logo uploaded successfully!', 'success');
      } catch (err) {
        console.error('Logo upload error:', err);
        notify('Failed to upload logo image: ' + err.message, 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };


  return (
    <div style={S.page}>
      {/* Top Bar */}
      <div style={S.topBar}>
        <div>
          <h2 style={S.title}>Header Configuration</h2>
          <p style={S.subtitle}>Manage your site's logo, branding, and header behavior</p>
        </div>
        <div style={S.topActions}>
          <button onClick={handleReset} style={S.resetBtn}>Reset</button>
          <button onClick={handleSave} style={S.saveBtn}>Save</button>
        </div>
      </div>
      
      <div style={S.section}>
        <div style={S.sectionHeader}>
          <Layout size={20} />
          <span>Brand Identity</span>
        </div>
        <div style={S.formGrid}>
          <div style={S.formGroup}>
            <label style={S.label}>Logo Text</label>
            <input 
              style={S.input} 
              value={formData.logoText} 
              onChange={e => setFormData({...formData, logoText: e.target.value})}
              placeholder="e.g., Example Hotel"
            />
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Logo Image (Optional)</label>
            <div style={S.uploadBox}>
              {formData.logoImage ? (
                <div style={S.previewWrapper}>
                  <img src={formData.logoImage} alt="Logo Preview" style={S.preview} />
                  <button onClick={() => setFormData({...formData, logoImage: ''})} style={S.removeBtn}>Remove</button>
                </div>
              ) : (
                <label style={S.uploadPlaceholder}>
                  <Image size={24} />
                  <span>{isLoading ? 'Uploading...' : 'Upload Logo'}</span>

                  <input type="file" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'logoImage')} accept="image/*" />
                </label>
              )}
            </div>
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Logo White Image (For Dark Hero)</label>
            <div style={S.uploadBox}>
              {formData.logoWhiteImage ? (
                <div style={S.previewWrapper}>
                  <img src={formData.logoWhiteImage} alt="Logo Preview" style={{...S.preview, backgroundImage: 'conic-gradient(#333 90deg, #1a1a1a 90deg 180deg, #333 180deg 270deg, #1a1a1a 270deg)', backgroundSize: '20px 20px'}} />
                  <button onClick={() => setFormData({...formData, logoWhiteImage: ''})} style={S.removeBtn}>Remove</button>
                </div>
              ) : (
                <label style={S.uploadPlaceholder}>
                  <Image size={24} />
                  <span>{isLoading ? 'Uploading...' : 'Upload White Logo'}</span>
                  <input type="file" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'logoWhiteImage')} accept="image/*" />
                </label>
              )}
            </div>
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Mobile Logo Image (Optional)</label>
            <div style={S.uploadBox}>
              {formData.logoMobileImage ? (
                <div style={S.previewWrapper}>
                  <img src={formData.logoMobileImage} alt="Logo Preview" style={S.preview} />
                  <button onClick={() => setFormData({...formData, logoMobileImage: ''})} style={S.removeBtn}>Remove</button>
                </div>
              ) : (
                <label style={S.uploadPlaceholder}>
                  <Image size={24} />
                  <span>{isLoading ? 'Uploading...' : 'Upload Mobile Logo'}</span>
                  <input type="file" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'logoMobileImage')} accept="image/*" />
                </label>
              )}
            </div>
          </div>
        </div>
        <div style={{...S.formGrid, marginTop: '2rem'}}>
          <div style={S.formGroup}>
            <label style={S.label}>Mobile Logo White (For Dark Hero)</label>
            <div style={S.uploadBox}>
              {formData.logoMobileWhiteImage ? (
                <div style={S.previewWrapper}>
                  <img src={formData.logoMobileWhiteImage} alt="Logo Preview" style={{...S.preview, backgroundImage: 'conic-gradient(#333 90deg, #1a1a1a 90deg 180deg, #333 180deg 270deg, #1a1a1a 270deg)', backgroundSize: '20px 20px'}} />
                  <button onClick={() => setFormData({...formData, logoMobileWhiteImage: ''})} style={S.removeBtn}>Remove</button>
                </div>
              ) : (
                <label style={S.uploadPlaceholder}>
                  <Image size={24} />
                  <span>{isLoading ? 'Uploading...' : 'Upload Mobile White Logo'}</span>
                  <input type="file" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'logoMobileWhiteImage')} accept="image/*" />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={S.section}>
        <div style={S.sectionHeader}>
          <Layout size={20} />
          <span>Header Behavior</span>
        </div>
        <div style={{ display: 'flex', gap: '3rem', marginTop: '1rem' }}>
          <label style={S.checkboxLabel}>
            <input 
              type="checkbox" 
              checked={formData.stickyHeader} 
              onChange={e => setFormData({...formData, stickyHeader: e.target.checked})}
            />
            Sticky Header (Stay on scroll)
          </label>
        </div>
      </div>
    </div>
  );
};

const S = {
  page: { padding: '1rem 0' },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    fontFamily: 'var(--font-heading)',
    color: '#584910',
    margin: 0,
  },
  subtitle: { color: '#7a6535', fontSize: '0.85rem', marginTop: '0.3rem' },
  topActions: { display: 'flex', gap: '0.8rem', flexShrink: 0, marginTop: '0.2rem' },
  resetBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.55rem 1.4rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(188,156,34,0.4)',
    borderRadius: '6px',
    color: '#7a6535',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
  },
  saveBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.55rem 1.4rem',
    backgroundColor: '#bc9c22',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
    boxShadow: '0 4px 12px rgba(188,156,34,0.25)',
  },
  section: { backgroundColor: 'rgba(255,255,255,0.65)', border: '1px solid rgba(188,156,34,0.2)', padding: '2rem', borderRadius: '12px', marginBottom: '1.5rem' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '1rem', color: '#bc9c22', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.1)', paddingBottom: '1rem' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  label: { fontSize: '0.8rem', color: '#7a6535', fontWeight: '600' },
  input: { padding: '12px 15px', border: '1px solid rgba(188,156,34,0.3)', borderRadius: '4px', outline: 'none', backgroundColor: '#FFF', color: '#2c1f05', fontFamily: 'inherit' },
  uploadBox: { border: '2px dashed rgba(188,156,34,0.2)', borderRadius: '8px', padding: '1rem', textAlign: 'center' },
  uploadPlaceholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#7a6535' },
  previewWrapper: { position: 'relative', display: 'inline-block' },
  preview: { maxHeight: '60px', width: 'auto', borderRadius: '4px' },
  removeBtn: { position: 'absolute', top: '-10px', right: '-10px', backgroundColor: '#ef4444', color: '#FFF', border: 'none', borderRadius: '4px', fontSize: '0.7rem', padding: '2px 8px', cursor: 'pointer' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', fontWeight: '600', color: '#584910' },
};

export default ManageHeader;
