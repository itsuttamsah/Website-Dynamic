import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import {
  ArrowLeft, Save, Upload, Plus, X,
  Calendar, Users, MapPin, Star, Sparkles, RefreshCw, Trash2
} from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const EventEditor = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { events, updateEvent, addEvent, notify, API_URL } = useHotel();

  const isEdit = !!slug;

  const initialData = {
    title: '',
    subtitle: '',
    image: '',
    description: '',
    capacity: '',
    heroText: '',
    heroSubText: '',
    features: [],
    highlights: [],
    setups: [],
    packages: []
  };

  const [formData, setFormData] = useState(initialData);
  const [newFeature, setNewFeature] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('Sparkles');


  const availableIcons = [
    { name: 'Calendar', Icon: Calendar },
    { name: 'Users', Icon: Users },
    { name: 'MapPin', Icon: MapPin },
    { name: 'Star', Icon: Star },
    { name: 'Sparkles', Icon: Sparkles },
    { name: 'Music', Icon: Sparkles }, // Fallback for now
    { name: 'Camera', Icon: Sparkles },
    { name: 'Mic', Icon: Sparkles },
  ];

  useEffect(() => {
    if (isEdit && events[slug]) {
      const item = events[slug];
      setFormData({
        ...initialData,
        ...item,
        heroText: item.heroText || '',
        heroSubText: item.heroSubText || item.introDesc || '',
        capacity: item.capacity || '',
      });
    }
  }, [slug, events, isEdit]);

  const handleSave = async () => {
    if (isLoading) return;
    if (!formData.title.trim()) {
      notify('Event category name is required.', 'error');
      return;
    }

    const newSlug = formData.title.trim().toLowerCase().replace(/\s+/g, '-');
    const saved = isEdit
      ? await updateEvent(slug, formData)
      : await addEvent(newSlug, formData);
    if (!saved) return;

    notify(`Event category ${isEdit ? 'updated' : 'added'} successfully!`);
    navigate('/admin/events');
  };

  const handleReset = () => {
    if (isEdit && events[slug]) {
      setFormData(events[slug]);
    } else {
      setFormData(initialData);
    }
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData({
        ...formData,
        features: [...(formData.features || []), { name: newFeature.trim(), icon: selectedIcon }]
      });
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    const updated = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: updated });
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
        const blob = await hotelImageToBlob(file);
        const imageUrl = await uploadImageToServer(blob, API_URL);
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
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{isEdit ? 'Edit Event Category' : 'Add New Category'}</h1>
          <p style={styles.subtitle}>{isEdit ? `Modifying ${formData.title}` : 'Configure your new event venue'}</p>
        </div>
      </div>

      <div style={styles.editorContent}>
        {/* HERO SECTION CONFIGURATION CARD */}
        <div className="glass" style={{ ...styles.heroCard, marginBottom: '2.5rem' }}>
          <div style={styles.heroCardHeader}>
            <div>
              <h3 style={styles.heroCardTitle}>Page Branding & Hero Setup</h3>
              <p style={styles.heroCardSubtitle}>Manage the cinematic backdrop and introductory text</p>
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
              </div>
            </div>
          </div>
        </div>

        {/* EVENT DETAILS SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Venue Details</h3>
            <p style={styles.cardSubtitle}>General information and capacity settings</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Event Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={styles.input}
                  placeholder="e.g. Wedding Package"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Subtitle / Tagline</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  style={styles.input}
                  placeholder="e.g. Your Dream Wedding Awaits"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Maximum Capacity</label>
                <input
                  type="text"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  style={styles.input}
                  placeholder="Enter event capacity"
                />
              </div>

              <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                <label style={styles.label}>Full Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  placeholder="Describe the venue and services..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURES MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Venue Features</h3>
            <p style={styles.cardSubtitle}>Highlights and services included</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  placeholder="Enter feature (e.g. Custom Lighting)"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  style={styles.input}
                />
                <button onClick={addFeature} style={styles.btnAddFeature}>
                  Add Feature
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                {availableIcons.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setSelectedIcon(item.name)}
                    style={{
                      backgroundColor: selectedIcon === item.name ? '#bc9c22' : 'rgba(255,255,255,0.8)',
                      color: selectedIcon === item.name ? '#2c1f05' : '#7a6535',
                      display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.8rem',
                      height: '34px',
                      border: '1px solid rgba(188,156,34,0.2)', borderRadius: '0px', cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '0.7rem' }}>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.featureGrid}>
              {(formData.features || []).map((feature, index) => {
                const IconObj = availableIcons.find(i => i.name === feature.icon) || { Icon: Sparkles };
                return (
                  <div key={index} style={styles.featureChip}>
                    <IconObj.Icon size={14} style={{ marginRight: '8px' }} />
                    <span>{feature.name}</span>
                    <button onClick={() => removeFeature(index)} style={styles.removeChip}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* HIGHLIGHTS MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>VENUE HIGHLIGHTS MANAGER</h3>
            <p style={styles.cardSubtitle}>Manage prominent features shown on the event detail page</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {(formData.highlights || []).map((hl, hlIdx) => (
                <div key={hlIdx} style={styles.highlightCard}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ width: '120px' }}>
                      <label style={styles.miniLabel}>Icon</label>
                      <select
                        value={hl.icon}
                        onChange={(e) => {
                          const updated = [...formData.highlights];
                          updated[hlIdx].icon = e.target.value;
                          setFormData({ ...formData, highlights: updated });
                        }}
                        style={styles.setupInput}
                      >
                        {availableIcons.map(icon => <option key={icon.name} value={icon.name}>{icon.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={styles.miniLabel}>Highlight Title</label>
                      <input
                        value={hl.title}
                        onChange={(e) => {
                          const updated = [...formData.highlights];
                          updated[hlIdx].title = e.target.value;
                          setFormData({ ...formData, highlights: updated });
                        }}
                        placeholder="e.g. Acoustic Sound"
                        style={styles.setupInput}
                      />
                    </div>
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.miniLabel}>Short Description</label>
                    <textarea
                      value={hl.desc}
                      onChange={(e) => {
                        const updated = [...formData.highlights];
                        updated[hlIdx].desc = e.target.value;
                        setFormData({ ...formData, highlights: updated });
                      }}
                      placeholder="Briefly describe this feature..."
                      style={{ ...styles.setupInput, minHeight: '80px', resize: 'none' }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      const updated = formData.highlights.filter((_, i) => i !== hlIdx);
                      setFormData({ ...formData, highlights: updated });
                    }}
                    style={styles.btnRemoveSetup}
                  >
                    <Trash2 size={14} style={{marginRight: '6px'}} /> Remove Highlight
                  </button>
                </div>
              ))}
              <div
                onClick={() => {
                  const updated = [...(formData.highlights || []), { title: '', desc: '', icon: 'Star' }];
                  setFormData({ ...formData, highlights: updated });
                }}
                className="admin-add-card"
                style={{ ...styles.btnAddSetupCard, padding: '2rem' }}
              >
                <Plus size={20} style={{marginBottom: '0.5rem'}} />
                <span>Add New Highlight</span>
              </div>
            </div>
          </div>
        </div>

        {/* SETUPS MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>VENUE SETUPS & CAPACITY</h3>
            <p style={styles.cardSubtitle}>Configure seating arrangements and their capacities</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
              {(formData.setups || []).map((setup, idx) => (
                <div key={idx} style={styles.setupCard}>
                  <div style={styles.inputGroup}>
                    <label style={styles.miniLabel}>Setup Name</label>
                    <input
                      value={setup.name}
                      onChange={(e) => {
                        const updated = [...formData.setups];
                        updated[idx].name = e.target.value;
                        setFormData({ ...formData, setups: updated });
                      }}
                      placeholder="e.g. Theater Style"
                      style={styles.setupInput}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.miniLabel}>Capacity</label>
                    <input
                      value={setup.capacity}
                      onChange={(e) => {
                        const updated = [...formData.setups];
                        updated[idx].capacity = e.target.value;
                        setFormData({ ...formData, setups: updated });
                      }}
                      placeholder="e.g. 200 Guests"
                      style={styles.setupInput}
                    />
                  </div>
                  <button
                    onClick={() => {
                      const updated = formData.setups.filter((_, i) => i !== idx);
                      setFormData({ ...formData, setups: updated });
                    }}
                    style={styles.btnRemoveSetup}
                  >
                    <Trash2 size={14} style={{marginRight: '6px'}} /> Remove Setup
                  </button>
                </div>
              ))}
              <div
                onClick={() => {
                  const updated = [...(formData.setups || []), { name: '', capacity: '' }];
                  setFormData({ ...formData, setups: updated });
                }}
                className="admin-add-card"
                style={styles.btnAddSetupCard}
              >
                <Plus size={20} style={{marginBottom: '0.5rem'}} />
                <span>Add New Setup Type</span>
              </div>
            </div>
          </div>
        </div>

        {/* PACKAGES MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>CULINARY PACKAGES BUILDER</h3>
            <p style={styles.cardSubtitle}>Design and manage event menus and beverage packages</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {(formData.packages || []).map((pkg, pkgIdx) => (
                <div key={pkgIdx} style={styles.packageCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div style={{ flex: 1, marginRight: '2rem' }}>
                      <label style={styles.miniLabel}>Package Name</label>
                      <input
                        value={pkg.name}
                        onChange={(e) => {
                          const updated = [...formData.packages];
                          updated[pkgIdx].name = e.target.value;
                          setFormData({ ...formData, packages: updated });
                        }}
                        placeholder="e.g. Royal Wedding Buffet"
                        style={{ ...styles.setupInput, fontSize: '1.1rem', fontWeight: '700' }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        const updated = formData.packages.filter((_, i) => i !== pkgIdx);
                        setFormData({ ...formData, packages: updated });
                      }}
                      style={styles.btnRemoveSetup}
                    >
                      <Trash2 size={14} style={{marginRight: '6px'}} /> Remove Package
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                    <div style={styles.inputGroup}>
                      <label style={styles.miniLabel}>Included Items (One per line)</label>
                      <textarea
                        value={pkg.items}
                        onChange={(e) => {
                          const updated = [...formData.packages];
                          updated[pkgIdx].items = e.target.value;
                          setFormData({ ...formData, packages: updated });
                        }}
                        placeholder="Enter menu items..."
                        style={{ ...styles.setupInput, minHeight: '130px', resize: 'vertical' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div style={styles.inputGroup}>
                        <label style={styles.miniLabel}>Price per Person</label>
                        <input
                          value={pkg.price}
                          onChange={(e) => {
                            const updated = [...formData.packages];
                            updated[pkgIdx].price = e.target.value;
                            setFormData({ ...formData, packages: updated });
                          }}
                          placeholder="e.g. $45"
                          style={styles.setupInput}
                        />
                      </div>
                      <div style={styles.inputGroup}>
                        <label style={styles.miniLabel}>Category / Type</label>
                        <input
                          value={pkg.type}
                          onChange={(e) => {
                            const updated = [...formData.packages];
                            updated[pkgIdx].type = e.target.value;
                            setFormData({ ...formData, packages: updated });
                          }}
                          placeholder="e.g. Dinner Buffet"
                          style={styles.setupInput}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div
                onClick={() => {
                  const updated = [...(formData.packages || []), { name: '', items: '', price: '', type: '' }];
                  setFormData({ ...formData, packages: updated });
                }}
                className="admin-add-card"
                style={{ ...styles.btnAddSetupCard, padding: '2.5rem' }}
              >
                <span>Add New Culinary Package</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM BUTTONS */}
        <div style={styles.footerActions}>
          <button onClick={() => navigate('/admin/events')} style={styles.btnList}>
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
  editorContent: { display: 'flex', flexDirection: 'column' },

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
  featureGrid: { display: 'flex', flexWrap: 'wrap', gap: '1rem' },
  featureChip: {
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
  btnAddFeature: {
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
  },
  setupCard: {
    padding: '1.5rem 1.8rem',
    backgroundColor: '#fff',
    border: '1px solid rgba(188, 156, 34, 0.15)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
    position: 'relative',
    boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
  },
  setupInput: {
    width: '100%', padding: '0.7rem 0.8rem',
    backgroundColor: '#fdfbf2',
    border: '1px solid rgba(88,73,16,0.1)',
    color: '#2c1f05', borderRadius: '6px', fontSize: '0.9rem',
    outline: 'none',
  },
  btnRemoveSetup: {
    color: '#dc2626', background: 'none', border: 'none',
    cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600',
    marginTop: '0.5rem', alignSelf: 'flex-start', padding: 0
  },
  btnAddSetupCard: {
    padding: '2rem',
    backgroundColor: 'rgba(188, 156, 34, 0.03)',
    border: '2px dashed rgba(188, 156, 34, 0.25)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.8rem',
    cursor: 'pointer',
    color: '#bc9c22',
    fontWeight: '700',
    fontSize: '0.9rem',
    transition: 'all 0.3s ease',
  },
  packageCard: {
    padding: '2.5rem',
    backgroundColor: '#fff',
    border: '1px solid rgba(188, 156, 34, 0.15)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
  },
  highlightCard: {
    padding: '1.5rem 1.8rem',
    backgroundColor: '#fff',
    border: '1px solid rgba(188, 156, 34, 0.15)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 4px 15px rgba(0,0,0,0.02)'
  },
};

export default EventEditor;
