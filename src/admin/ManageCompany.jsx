import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Save, Building, Hash, MapPin, Phone, Mail, Globe, Calendar, Info, Upload, Trash2 } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const ManageCompany = () => {
  const { companyDetails, updateCompanyDetails, notify, API_URL } = useHotel();
  const [formData, setFormData] = useState(companyDetails);
  const [isLoading, setIsLoading] = useState(false);


  const handleReset = () => {
    setFormData(companyDetails);
    notify('Changes have been reset.', 'success');
  };

  const handleSave = () => {
    updateCompanyDetails(formData);
    notify('Company details saved successfully!');
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsLoading(true);
      const blob = await hotelImageToBlob(file);
      const url = await uploadImageToServer(blob, API_URL);
      setFormData({ ...formData, logo: url });
      notify('Logo uploaded successfully');
    } catch (err) {
      console.error('Logo upload error:', err);
      notify('Failed to upload logo: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div style={S.page}>
      {/* Top Bar */}
      <div style={S.topBar}>
        <div>
          <h2 style={S.title}>Company Details</h2>
          <p style={S.subtitle}>Manage your official registration and contact information</p>
        </div>
        <div style={S.topActions}>
          <button onClick={handleReset} style={S.resetBtn}>Reset</button>
          <button onClick={handleSave} style={S.saveBtn}>Save</button>
        </div>
      </div>

      <div style={S.grid}>
        <div style={S.mainCol}>
          {/* Basic Identification */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Building size={18} />
              <span>Brand Identity & Logo</span>
            </div>
            
            {/* Logo Upload Section */}
            <div style={S.logoSection}>
              <div style={S.logoPreview}>
                {formData.logo ? (
                  <img src={formData.logo} alt="Company Logo" style={S.logoImg} />
                ) : (
                  <div style={S.logoPlaceholder}>
                    <Building size={40} opacity={0.3} />
                    <span>No Logo</span>
                  </div>
                )}
              </div>
              <div style={S.logoActions}>
                <label style={S.uploadBtn}>
                  <Upload size={16} />
                  {isLoading ? 'Uploading...' : 'Upload New Logo'}

                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                </label>
                {formData.logo && (
                  <button onClick={() => setFormData({ ...formData, logo: '' })} style={S.removeBtn}>
                    <Trash2 size={16} />
                    Remove
                  </button>
                )}
                <p style={S.logoTip}>Recommended size: 300x150px. Transparent PNG preferred.</p>
              </div>
            </div>

            <div style={S.formGrid}>
              <div style={S.formGroup}>
                <label style={S.label}>Company Name (Official)</label>
                <input
                  style={S.input}
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Official Company Name"
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Display Name (For Website)</label>
                <input
                  style={S.input}
                  value={formData.displayName}
                  onChange={e => setFormData({ ...formData, displayName: e.target.value })}
                  placeholder="e.g. Example Hotel"
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Tagline</label>
                <input
                  style={S.input}
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="Marketing Tagline"
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Established Year</label>
                <input
                  style={S.input}
                  type="number"
                  value={formData.establishedYear}
                  onChange={e => setFormData({ ...formData, establishedYear: e.target.value })}
                  placeholder="e.g. 2020"
                />
              </div>
            </div>
          </div>

          {/* Official Contact */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Info size={18} />
              <span>Official Contact Info</span>
            </div>
            <div style={S.formGrid}>
              <div style={S.formGroup}>
                <label style={S.label}>Official Address</label>
                <input
                  style={S.input}
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Official Phone</label>
                <input
                  style={S.input}
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>WhatsApp Number</label>
                <input
                  style={S.input}
                  value={formData.whatsapp}
                  onChange={e => setFormData({ ...formData, whatsapp: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Official Email</label>
                <input
                  style={S.input}
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Official Website</label>
                <input
                  style={S.input}
                  value={formData.website}
                  onChange={e => setFormData({ ...formData, website: e.target.value })}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Business Hours</label>
                <input
                  style={S.input}
                  value={formData.businessHours}
                  onChange={e => setFormData({ ...formData, businessHours: e.target.value })}
                  placeholder="e.g. Mon-Fri, 9AM-6PM"
                />
              </div>
            </div>
          </div>
        </div>

        <div style={S.sideCol}>
          {/* Legal Information */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Hash size={18} />
              <span>Legal & Registration</span>
            </div>
            <div style={{...S.formGrid, gridTemplateColumns: '1fr'}}>
              <div style={S.formGroup}>
                <label style={S.label}>Registration Number</label>
                <input
                  style={S.input}
                  value={formData.regNumber}
                  onChange={e => setFormData({ ...formData, regNumber: e.target.value })}
                  placeholder="Govt. Reg. No."
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>PAN / VAT Number</label>
                <input
                  style={S.input}
                  value={formData.panNumber}
                  onChange={e => setFormData({ ...formData, panNumber: e.target.value })}
                  placeholder="Tax Identification No."
                />
              </div>
            </div>
          </div>

          {/* Company Bio */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Info size={18} />
              <span>Company Bio</span>
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>About the Company</label>
              <textarea
                style={S.textarea}
                value={formData.bio}
                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Brief description of your company..."
              />
            </div>
          </div>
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
    marginBottom: '2rem',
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
    borderRadius: '0',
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
    borderRadius: '0',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
    boxShadow: '0 4px 12px rgba(188,156,34,0.25)',
  },
  grid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' },
  mainCol: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  sideCol: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  section: { backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid rgba(188,156,34,0.15)', padding: '2rem', borderRadius: '12px' },
  sectionHeader: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '0.8rem', 
    color: '#bc9c22', 
    fontWeight: '700', 
    textTransform: 'uppercase', 
    letterSpacing: '1.5px', 
    fontSize: '0.85rem', 
    marginBottom: '1.8rem', 
    borderBottom: '1px solid rgba(188,156,34,0.1)', 
    paddingBottom: '0.8rem' 
  },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  label: { fontSize: '0.75rem', color: '#7a6535', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { 
    padding: '12px', 
    border: '1px solid rgba(188,156,34,0.25)', 
    borderRadius: '6px', 
    outline: 'none', 
    backgroundColor: '#FFF', 
    color: '#2c1f05', 
    fontFamily: 'inherit',
    fontSize: '0.95rem',
    transition: 'all 0.3s ease'
  },
  textarea: { 
    padding: '12px', 
    border: '1px solid rgba(188,156,34,0.25)', 
    borderRadius: '6px', 
    outline: 'none', 
    backgroundColor: '#FFF', 
    color: '#2c1f05', 
    fontFamily: 'inherit', 
    minHeight: '150px', 
    resize: 'vertical',
    fontSize: '0.95rem'
  },
  logoSection: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center',
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: 'rgba(188,156,34,0.05)',
    borderRadius: '12px',
    border: '1px dashed rgba(188,156,34,0.3)',
  },
  logoPreview: {
    width: '180px',
    height: '100px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    border: '1px solid rgba(188,156,34,0.1)',
  },
  logoImg: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain',
  },
  logoPlaceholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#7a6535',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  logoActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  uploadBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.6rem 1.2rem',
    backgroundColor: '#bc9c22',
    color: '#fff',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  removeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.6rem 1.2rem',
    backgroundColor: 'transparent',
    color: '#ff4444',
    border: '1px solid rgba(255,68,68,0.2)',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  logoTip: {
    fontSize: '0.7rem',
    color: '#7a6535',
    margin: 0,
    fontStyle: 'italic',
  },
};

export default ManageCompany;
