import { useState, useRef } from 'react';
import { useHotel } from '../context/HotelContext';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const SiteSettings = () => {
  const { 
    footerSettings, updateFooter, contactHero, setContactHero, 
    heroHighlightWords, setHeroHighlightWords, bookingSuccessTitle, setBookingSuccessTitle, 
    diningSignatureFeatures, setDiningSignatureFeatures, diningRatingTagline, setDiningRatingTagline,
    adminUser, setAdminUser,
    siteIdentity, updateSiteIdentity,
    saveAllSettings, notify, API_URL, purgeDemoRecords
  } = useHotel();


  const [formData, setFormData] = useState(footerSettings);
  const [heroData, setHeroData] = useState(contactHero);
  const [identityData, setIdentityData] = useState(siteIdentity);
  const [highlights, setHighlights] = useState((heroHighlightWords || []).join(', '));
  const [successTitle, setSuccessTitle] = useState(bookingSuccessTitle);
  const [adminData, setAdminData] = useState(adminUser);
  const [ratingTagline, setRatingTagline] = useState(diningRatingTagline);
  const [signatures, setSignatures] = useState(diningSignatureFeatures);
  const [isLoading, setIsLoading] = useState(false);



  const fileInputRef = useRef(null);
  const faviconInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        setHeroData({ ...heroData, image: url });
        notify("Hero image uploaded");
      } catch (err) {
        console.error("Image upload failed", err);
        notify("Failed to upload image: " + err.message, "error");
      } finally {
        setIsLoading(false);
      }
    }
  };


  const handleFaviconChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsLoading(true);
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        setIdentityData({ ...identityData, favicon: url });
        notify("Favicon uploaded");
      } catch (err) {
        console.error("Favicon upload failed", err);
        notify("Failed to upload favicon: " + err.message, "error");
      } finally {
        setIsLoading(false);
      }
    }
  };



  const updateSignature = (index, field, value) => {
    const updated = [...signatures];
    updated[index][field] = value;
    setSignatures(updated);
  };

  const handleSaveAll = async () => {
    setIsLoading(true);
    try {
      updateFooter(formData);
      setContactHero(heroData);
      updateSiteIdentity(identityData);
      setHeroHighlightWords(highlights.split(',').map(w => w.trim()).filter(Boolean));
      setBookingSuccessTitle(successTitle);
      setAdminUser(adminData);
      setDiningRatingTagline(ratingTagline);
      setDiningSignatureFeatures(signatures);
      
      // Fix Problem 1: Explicitly sync to backend with token
      await saveAllSettings();
    } catch (err) {
      notify("Failed to save changes: " + err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>Site Settings</h1>

      <div style={styles.editorContent}>
        {/* GLOBAL SITE IDENTITY */}
        <div className="glass" style={{ ...styles.card, marginBottom: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Global Site Identity</h3>
            <p style={styles.cardSubtitle}>Manage how your website appears in search results and browser tabs</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Browser Tab Title</label>
                <input
                  type="text"
                  value={identityData.title}
                  onChange={(e) => setIdentityData({ ...identityData, title: e.target.value })}
                  placeholder="e.g. Example Hotel | Comfort & Service"
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Browser Favicon (Icon)</label>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                  {identityData.favicon && (
                    <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.3)', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={identityData.favicon} alt="Favicon" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                    </div>
                  )}
                  <button 
                    onClick={() => faviconInputRef.current.click()} 
                    style={styles.btnUpload}
                  >
                    {isLoading ? 'Processing...' : 'Upload Icon'}

                  </button>
                  <input type="file" ref={faviconInputRef} hidden onChange={handleFaviconChange} accept="image/*" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ADMIN PROFILE CONFIGURATION */}
        <div className="glass" style={{ ...styles.card, marginBottom: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Administrator Identity</h3>
            <p style={styles.cardSubtitle}>Configure your professional name and email shown in the dashboard</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Admin Display Name</label>
                <input
                  type="text"
                  value={adminData?.name || ''}
                  onChange={(e) => setAdminData({ ...(adminData || {}), name: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Admin Primary Email</label>
                <input
                  type="email"
                  value={adminData?.email || ''}
                  onChange={(e) => setAdminData({ ...(adminData || {}), email: e.target.value })}
                  style={styles.input}
                />
              </div>
            </div>
          </div>
        </div>

        {/* DINING CONTENT CONFIGURATION */}
        <div className="glass" style={{ ...styles.card, marginBottom: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Dining Section Highlights</h3>
            <p style={styles.cardSubtitle}>Manage the regional rating tagline and signature features on the Dining page</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ ...styles.formGroup, marginBottom: '2.5rem' }}>
              <label style={styles.label}>Regional Rating Tagline</label>
              <input
                type="text"
                value={ratingTagline}
                onChange={(e) => setRatingTagline(e.target.value)}
                placeholder="e.g. Guest favourite"
                style={styles.input}
              />
            </div>

            <div style={{ borderTop: '1px solid rgba(88,73,16,0.1)', paddingTop: '2rem' }}>
              <label style={{ ...styles.label, marginBottom: '1.5rem', display: 'block' }}>Signature Features (Cards)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {signatures.map((sig, idx) => (
                  <div key={sig.id} style={{ padding: '1.5rem', backgroundColor: 'rgba(188,156,34,0.05)', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.1)' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ fontSize: '11px', color: '#7a6535', textTransform: 'uppercase' }}>Feature {idx + 1} Title</label>
                      <input 
                        value={sig.title} 
                        onChange={(e) => updateSignature(idx, 'title', e.target.value)}
                        style={{ ...styles.input, marginTop: '5px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: '#7a6535', textTransform: 'uppercase' }}>Feature Description</label>
                      <textarea 
                        value={sig.desc} 
                        onChange={(e) => updateSignature(idx, 'desc', e.target.value)}
                        style={{ ...styles.textarea, minHeight: '60px', marginTop: '5px' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CONTACT HERO CONFIGURATION CARD */}
        <div className="glass" style={{ ...styles.card, marginBottom: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Contact Page Hero</h3>
            <p style={styles.cardSubtitle}>Configure the cinematic header for the Contact Us page</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Hero Overlay Title</label>
                <input
                  type="text"
                  value={heroData?.text || ''}
                  onChange={(e) => setHeroData({ ...(heroData || {}), text: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Background Image</label>
                {heroData.image && (
                  <div style={{ marginBottom: '0.5rem', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.3)' }}>
                    <img src={heroData.image} alt="Hero Preview" style={{ width: '100%', height: '100px', objectFit: 'cover', display: 'block' }} />
                  </div>
                )}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <button 
                    onClick={() => fileInputRef.current.click()} 
                    style={styles.btnUpload}
                  >
                    {isLoading ? 'Uploading...' : 'Upload Image'}

                  </button>
                  <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} />
                  {heroData.image && (
                    <button 
                      onClick={() => setHeroData({ ...heroData, image: '' })}
                      style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Introduction Title</label>
                <input
                  type="text"
                  value={heroData?.introTitle || ''}
                  onChange={(e) => setHeroData({ ...(heroData || {}), introTitle: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Introduction Description</label>
                <textarea
                  value={heroData?.introDesc || ''}
                  onChange={(e) => setHeroData({ ...(heroData || {}), introDesc: e.target.value })}
                  style={{ ...styles.textarea, minHeight: '60px' }}
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER CONFIGURATION CARD */}
        <div className="glass" style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Footer & Branding</h3>
            <p style={styles.cardSubtitle}>Manage company information displayed in the website footer</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                <label style={styles.label}>About Company (Footer Text)</label>
                <textarea
                  value={formData?.aboutText || ''}
                  onChange={(e) => setFormData({ ...(formData || {}), aboutText: e.target.value })}
                  style={styles.textarea}
                ></textarea>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Office Address</label>
                <input
                  type="text"
                  value={formData?.address || ''}
                  onChange={(e) => setFormData({ ...(formData || {}), address: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Primary Contact Number</label>
                <input
                  type="text"
                  value={formData?.phone || ''}
                  onChange={(e) => setFormData({ ...(formData || {}), phone: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Public Email Address</label>
                <input
                  type="email"
                  value={formData?.email || ''}
                  onChange={(e) => setFormData({ ...(formData || {}), email: e.target.value })}
                  style={styles.input}
                />
              </div>

            </div>
          </div>
        </div>

        {/* MARKETING & UI CONFIGURATION CARD */}
        <div className="glass" style={{ ...styles.card, marginTop: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Marketing & UI Content</h3>
            <p style={styles.cardSubtitle}>Manage dynamic text highlighting and system messages</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                <label style={styles.label}>Hero Highlighted Words</label>
                <input
                  type="text"
                  value={highlights}
                  onChange={(e) => setHighlights(e.target.value)}
                  placeholder="e.g. Extraordinary, Luxury, Unforgettable"
                  style={styles.input}
                />
                <p style={{ fontSize: '0.75rem', color: '#7a6535', marginTop: '-0.4rem' }}>Enter words separated by commas. These words will be italicized and colored gold in the home page hero.</p>
              </div>

              <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                <label style={styles.label}>Booking Success Message Title</label>
                <input
                  type="text"
                  value={successTitle}
                  onChange={(e) => setSuccessTitle(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>
          </div>
        </div>

        {/* SYSTEM MAINTENANCE & DATA */}
        <div className="glass" style={{ ...styles.card, marginTop: '3rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>System Maintenance & Data</h3>
            <p style={styles.cardSubtitle}>Manage persistent storage and clear legacy demo records</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '1.5rem', borderRadius: '8px', border: '1px dashed rgba(239, 68, 68, 0.3)' }}>
              <div>
                <h4 style={{ margin: 0, color: '#ef4444', fontSize: '1rem' }}>Clear All Bookings & Messages</h4>
                <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.85rem', color: '#7a6535' }}>This will permanently remove all stored bookings and guest messages from the system.</p>
              </div>
              <button 
                onClick={async () => {
                  if (window.confirm('Are you sure? This will delete all booking and message history.')) {
                    await purgeDemoRecords();
                  }
                }} 
                style={{ ...styles.btnReset, backgroundColor: '#ef4444', color: '#fff' }}
              >
                Purge Demo Data
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTIONS */}
        <div style={styles.footerActions}>
          <button onClick={() => { setFormData(footerSettings); setHeroData(contactHero); }} style={styles.btnReset}>
            Reset
          </button>
          <button onClick={handleSaveAll} style={styles.btnSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto' },
  pageTitle: { fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '2.5rem', color: '#584910' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    border: '1px solid rgba(188,156,34,0.2)',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  cardHeader: { padding: '2rem', borderBottom: '1px solid rgba(88,73,16,0.1)' },
  cardTitle: { fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: '#584910', marginBottom: '0.3rem' },
  cardSubtitle: { fontSize: '0.85rem', color: '#7a6535' },
  cardBody: { padding: '2rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  label: { 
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
    minHeight: '100px', resize: 'vertical',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  footerActions: {
    marginTop: '3rem', padding: '2rem 0',
    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem',
    borderTop: '1px solid rgba(88,73,16,0.1)',
  },
  rightActions: { display: 'flex', gap: '1.5rem' },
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
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  btnUpload: {
    backgroundColor: 'rgba(188, 156, 34, 0.05)', border: '1px dashed rgba(188, 156, 34, 0.5)',
    color: '#7a6535', padding: '0.5rem 1rem', borderRadius: '4px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    transition: 'all 0.3s ease'
  }
};

export default SiteSettings;
