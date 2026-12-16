import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import {
  Plus, X, Upload, Utensils, Clock, MapPin, Star,
  Wine, Coffee, Flame, Save, RefreshCw, ArrowLeft,
  Trash2, Sparkles, SquarePen
} from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const DiningEditor = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { dining, updateDining, addDining, notify, API_URL } = useHotel();

  const isEdit = !!slug;

  const initialData = {
    title: '',
    type: '',
    cuisine: '',
    description: '',
    image: '',
    heroText: '',
    heroSubText: '',
    hours: '',
    location: '',
    features: [],
    menuCategories: []
  };

  const [formData, setFormData] = useState(initialData);
  const [newFeature, setNewFeature] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('Utensils');


  const availableIcons = [
    { name: 'Utensils', Icon: Utensils },
    { name: 'Clock', Icon: Clock },
    { name: 'MapPin', Icon: MapPin },
    { name: 'Star', Icon: Star },
    { name: 'Wine', Icon: Wine },
    { name: 'Coffee', Icon: Coffee },
    { name: 'Flame', Icon: Flame },
    { name: 'Sparkles', Icon: Sparkles },
  ];

  useEffect(() => {
    if (isEdit && dining[slug]) {
      const item = dining[slug];
      setFormData({
        ...initialData,
        ...item,
        heroText: item.heroText || '',
        heroSubText: item.heroSubText || item.introDesc || '',
        hours: item.hours || '',
        location: item.location || '',
      });
    }
  }, [slug, isEdit, dining]);

  const handleSave = async () => {
    if (isLoading) return;
    if (!formData.title.trim()) {
      notify('Restaurant name is required.', 'error');
      return;
    }

    const newSlug = formData.title.trim().toLowerCase().replace(/\s+/g, '-');
    const saved = isEdit
      ? await updateDining(slug, formData)
      : await addDining(newSlug, formData);
    if (!saved) return;

    notify(`Restaurant ${isEdit ? 'updated' : 'added'} successfully!`);
    navigate('/admin/dining');
  };

  const handleReset = () => {
    if (isEdit && dining[slug]) {
      setFormData(dining[slug]);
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


      <div style={styles.editorContent}>
        {/* HERO SECTION CONFIGURATION CARD */}
        <div className="glass" style={{ ...styles.heroCard, marginBottom: '2.5rem' }}>
          <div style={styles.heroCardHeader}>
            <div>
              <h3 style={styles.heroCardTitle}>Page Branding & Hero Setup</h3>
              <p style={styles.heroCardSubtitle}>Manage the cinematic backdrop and introductory text for this restaurant</p>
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
                    <Upload size={24} color="#FFF" />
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

        {/* RESTAURANT DETAILS SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Venue Details</h3>
            <p style={styles.cardSubtitle}>General information and operating hours</p>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Restaurant Name</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Venue Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  style={styles.input}
                >
                  <option value="">Select venue type</option>
                  <option value="Fine Dining">Fine Dining</option>
                  <option value="Casual Dining">Casual Dining</option>
                  <option value="Bar & Lounge">Bar & Lounge</option>
                  <option value="Cafe">Cafe</option>
                  <option value="Buffet">Buffet</option>
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Cuisine Type</label>
                <input
                  type="text"
                  value={formData.cuisine}
                  onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
                  style={styles.input}
                  placeholder="e.g. Italian, local cuisine"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Operating Hours</label>
                <input
                  type="text"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  style={styles.input}
                  placeholder="Enter operating hours"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Location / Floor</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  style={styles.input}
                  placeholder="Enter location or floor"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Dress Code</label>
                <input
                  type="text"
                  value={formData.dressCode || ''}
                  onChange={(e) => setFormData({ ...formData, dressCode: e.target.value })}
                  style={styles.input}
                  placeholder="Enter dress code"
                />
              </div>

              <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                <label style={styles.label}>Full Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  placeholder="Describe the dining experience..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURES MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Venue Features</h3>
            <p style={styles.cardSubtitle}>Manage special offerings and highlights</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  placeholder="Enter feature (e.g. Wine Cellar)"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  style={styles.input}
                />
                <button onClick={addFeature} style={styles.btnAddFeature}>
                  Add Feature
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

            <div style={styles.featureGrid}>
              {(formData.features || []).map((feature, index) => {
                const IconObj = availableIcons.find(i => i.name === feature.icon) || { Icon: Utensils };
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
              {(!formData.features || formData.features.length === 0) && (
                <p style={{ color: '#7a6535', fontSize: '0.9rem' }}>No features added yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* HIGHLIGHTS MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>VENUE HIGHLIGHTS MANAGER</h3>
            <p style={styles.cardSubtitle}>Manage prominent features shown on the dining detail page</p>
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
                        placeholder="e.g. Vintage Cellar"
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
                <Plus size={24} />
                <span>Add New Highlight</span>
              </div>
            </div>
          </div>
        </div>

        {/* MENU MANAGEMENT SECTION */}
        <div className="glass" style={{ ...styles.card, marginTop: '2.5rem' }}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>CULINARY MENU BUILDER</h3>
            <p style={styles.cardSubtitle}>Design and manage your restaurant's food and beverage menu</p>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              {(formData.menuCategories || []).map((category, catIndex) => (
                <div key={category.id} style={styles.categoryWrap}>
                  <div style={styles.categoryHead}>
                    <input
                      style={styles.categoryTitleInput}
                      value={category.name}
                      onChange={(e) => {
                        const updated = [...formData.menuCategories];
                        updated[catIndex].name = e.target.value;
                        setFormData({ ...formData, menuCategories: updated });
                      }}
                      placeholder="Enter Categories"
                    />
                    <button
                      onClick={() => {
                        const updated = formData.menuCategories.filter((_, i) => i !== catIndex);
                        setFormData({ ...formData, menuCategories: updated });
                      }}
                      style={styles.btnRemoveCategory}
                    >
                      <Trash2 size={24} />
                    </button>
                  </div>

                  <div style={styles.menuItemsList}>
                    {(category.items || []).map((item, itemIndex) => (
                      <div key={itemIndex} style={styles.menuItemRow}>
                        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                          <input
                            style={styles.itemInput}
                            value={item.name}
                            onChange={(e) => {
                              const updated = [...formData.menuCategories];
                              updated[catIndex].items[itemIndex].name = e.target.value;
                              setFormData({ ...formData, menuCategories: updated });
                            }}
                            placeholder="Item Name"
                          />
                          <input
                            style={styles.itemInput}
                            value={item.price}
                            onChange={(e) => {
                              const updated = [...formData.menuCategories];
                              updated[catIndex].items[itemIndex].price = e.target.value;
                              setFormData({ ...formData, menuCategories: updated });
                            }}
                            placeholder="Price"
                          />
                          <button
                            onClick={() => {
                              const updated = [...formData.menuCategories];
                              updated[catIndex].items = updated[catIndex].items.filter((_, i) => i !== itemIndex);
                              setFormData({ ...formData, menuCategories: updated });
                            }}
                            style={styles.btnItemX}
                          >
                            X
                          </button>
                        </div>
                        <div style={{ display: 'flex', gap: '1.5rem' }}>
                          <textarea
                            style={styles.itemTextarea}
                            value={item.description}
                            onChange={(e) => {
                              const updated = [...formData.menuCategories];
                              updated[catIndex].items[itemIndex].description = e.target.value;
                              setFormData({ ...formData, menuCategories: updated });
                            }}
                            placeholder="Description"
                          />
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <select
                              style={styles.itemSelect}
                              value={item.dietary || 'Type'}
                              onChange={(e) => {
                                const updated = [...formData.menuCategories];
                                updated[catIndex].items[itemIndex].dietary = e.target.value;
                                setFormData({ ...formData, menuCategories: updated });
                              }}
                            >
                              <option value="Type">Type</option>
                              <option value="Veg">Vegetarian</option>
                              <option value="Non-Veg">Non-Veg</option>
                              <option value="Vegan">Vegan</option>
                            </select>
                            <button
                              onClick={() => {
                                const updated = [...formData.menuCategories];
                                updated[catIndex].items.push({ name: '', description: '', price: '', dietary: 'Type' });
                                setFormData({ ...formData, menuCategories: updated });
                              }}
                              style={styles.btnItemAdd}
                            >
                              <Plus size={16} style={{marginRight: '6px'}} /> ADD MENU ITEM
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {(category.items || []).length === 0 && (
                      <button
                        onClick={() => {
                          const updated = [...formData.menuCategories];
                          updated[catIndex].items.push({ name: '', description: '', price: '', dietary: 'Type' });
                          setFormData({ ...formData, menuCategories: updated });
                        }}
                        style={styles.btnItemAdd}
                      >
                        <Plus size={16} style={{marginRight: '6px'}} /> ADD FIRST MENU ITEM
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div
                onClick={() => {
                  const updated = [...(formData.menuCategories || []), { id: Date.now(), name: '', items: [] }];
                  setFormData({ ...formData, menuCategories: updated });
                }}
                className="admin-add-card"
                style={{ ...styles.btnAddSetupCard, width: '100%', padding: '2rem' }}
              >
                <Plus size={24} />
                <span>Add New Menu Category</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM BUTTONS */}
        <div style={styles.footerActions}>
          <button onClick={() => navigate('/admin/dining')} style={styles.btnList}>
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
  btnAddHighlight: {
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
    color: '#fcfbf6', padding: '0 18px', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  btnReset: {
    backgroundColor: '#7e7e7e', border: 'none',
    color: '#f2efef', padding: '0 20px', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  btnSave: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: '#ffffff', padding: '0 2rem', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
  },

  // HIGHLIGHTS MANAGER STYLES
  highlightEditorBox: {
    padding: '2rem',
    borderRadius: '16px',
    backgroundColor: '#FFF',
    border: '1px solid rgba(188, 156, 34, 0.12)',
    boxShadow: '0 4px 20px rgba(88, 73, 16, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease',
  },
  hlHeader: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'flex-end',
  },
  hlIconGroup: {
    width: '120px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  iconSelect: {
    width: '100%',
    padding: '0.8rem',
    border: '1px solid rgba(88, 73, 16, 0.12)',
    borderRadius: '8px',
    backgroundColor: 'rgba(188, 156, 34, 0.03)',
    color: '#584910',
    fontSize: '0.85rem',
    fontWeight: '600',
    outline: 'none',
    cursor: 'pointer',
  },
  hlTitleInput: {
    width: '100%',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid rgba(188, 156, 34, 0.1)',
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#584910',
    outline: 'none',
    padding: '0.6rem 0',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  hlTextarea: {
    width: '100%',
    padding: '1rem',
    minHeight: '100px',
    backgroundColor: 'rgba(188, 156, 34, 0.01)',
    border: '1px solid rgba(88, 73, 16, 0.08)',
    borderRadius: '8px',
    color: '#7a6535',
    fontSize: '0.9rem',
    lineHeight: '1.5',
    outline: 'none',
    resize: 'none',
  },
  btnDeleteHighlight: {
    background: 'none',
    border: 'none',
    color: '#dc2626',
    cursor: 'pointer',
    opacity: 0.4,
    transition: 'opacity 0.2s ease',
    padding: '0.5rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    color: '#7a6535',
    opacity: 0.7,
  },

  // MENU BUILDER STYLES
  categoryWrap: {
    backgroundColor: '#FFF',
    borderRadius: '20px',
    border: '1px solid rgba(188, 156, 34, 0.15)',
    boxShadow: '0 10px 40px rgba(88, 73, 16, 0.05)',
    overflow: 'hidden',
  },
  categoryHead: {
    padding: '1.5rem 2.5rem',
    backgroundColor: 'rgba(188, 156, 34, 0.04)',
    borderBottom: '1px solid rgba(188, 156, 34, 0.1)',
    display: 'flex',
    alignItems: 'flex-end',
    gap: '2rem',
  },
  categoryTitleInput: {
    background: 'none',
    border: 'none',
    borderBottom: '2px solid rgba(188, 156, 34, 0.15)',
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#584910',
    width: '100%',
    outline: 'none',
    padding: '0.4rem 0',
    textTransform: 'uppercase',
    letterSpacing: '2px',
  },
  btnRemoveCategory: {
    background: 'none',
    border: 'none',
    color: '#dc2626',
    cursor: 'pointer',
    padding: '0.8rem',
    opacity: 0.4,
    transition: 'opacity 0.2s ease',
  },
  menuItemsList: {
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  menuItemRow: {
    display: 'flex',
    gap: '2.5rem',
    padding: '2rem',
    backgroundColor: 'rgba(188, 156, 34, 0.015)',
    borderRadius: '12px',
    border: '1px solid rgba(88, 73, 16, 0.06)',
    position: 'relative',
    transition: 'all 0.3s ease',
  },
  itemInput: {
    width: '100%',
    padding: '0.8rem 1rem',
    backgroundColor: '#FFF',
    border: '1px solid rgba(88, 73, 16, 0.12)',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2c1f05',
    outline: 'none',
    marginBottom: '1rem',
  },
  itemTextarea: {
    width: '100%',
    padding: '0.8rem 1rem',
    minHeight: '80px',
    backgroundColor: '#FFF',
    border: '1px solid rgba(88, 73, 16, 0.1)',
    borderRadius: '8px',
    fontSize: '0.9rem',
    color: '#7a6535',
    outline: 'none',
    resize: 'none',
    lineHeight: '1.5',
  },
  itemSelect: {
    width: '100%',
    padding: '0.8rem',
    backgroundColor: '#FFF',
    border: '1px solid rgba(88, 73, 16, 0.12)',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#584910',
    outline: 'none',
    cursor: 'pointer',
  },
  btnTrashSide: {
    background: 'none', border: 'none', color: '#dc2626',
    cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center',
  },
  btnEditSide: {
    background: 'none', border: '1px solid #bc9c22', color: '#bc9c22',
    cursor: 'pointer', padding: '0.4rem', borderRadius: '4px', display: 'flex', alignItems: 'center',
  },
  btnItemX: {
    background: 'none', border: 'none', color: '#000', fontWeight: 'bold',
    cursor: 'pointer', fontSize: '1.1rem',
  },
  btnItemAdd: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0.8rem 1.5rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem',
    textTransform: 'uppercase', letterSpacing: '1px',
    height: '34px', display: 'flex', alignItems: 'center', alignSelf: 'flex-end'
  },
  btnAddCategoryMain: {
    alignSelf: 'flex-start', padding: '0 2rem', backgroundColor: '#bc9c22',
    color: '#FFF', border: 'none', borderRadius: '0px', fontWeight: '700',
    fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.8rem',
    height: '34px'
  },
  itemInput: {
    flex: 1, padding: '0.8rem 1rem', border: '1px solid #ced4da', borderRadius: '4px',
    backgroundColor: '#FFF', fontSize: '0.95rem', color: '#2c1f05', outline: 'none',
  },
  itemTextarea: {
    flex: 2, padding: '0.8rem 1rem', border: '1px solid #ced4da', borderRadius: '4px',
    backgroundColor: '#FFF', fontSize: '0.95rem', color: '#2c1f05', outline: 'none',
    minHeight: '120px', resize: 'none',
  },
  itemSelect: {
    padding: '0.8rem', border: '1px solid #ced4da', borderRadius: '4px',
    backgroundColor: '#FFF', fontSize: '0.95rem', color: '#7a6535', outline: 'none',
  },
  categoryTitleInput: {
    padding: '0.8rem 1.2rem', border: '1px solid #ced4da', borderRadius: '4px',
    backgroundColor: '#FFF', fontSize: '1.1rem', color: '#584910', width: '350px',
    outline: 'none',
  },
  categoryWrap: {
    border: '1px solid #e9ecef', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#fff',
  },
  categoryHead: {
    padding: '1.2rem 1.5rem', borderBottom: '1px solid #e9ecef',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  menuItemsList: {
    padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem',
  },
  menuItemRow: {
    padding: '1.5rem', borderBottom: '1px solid #f1f3f5',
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
};

export default DiningEditor;
