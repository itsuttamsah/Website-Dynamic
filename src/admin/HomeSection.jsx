import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { 
  Save, Layout, Star, MessageSquare, Megaphone, 
  Bed, Coffee, ShieldCheck, Eye, EyeOff, Plus, Trash2, Camera,
  Grid, Check, X, BarChart3
} from 'lucide-react';

const HomeSection = () => {
  const { rooms, dining, homeContent, setHomeContent, homeFeatures, setHomeFeatures, homeSections, setHomeSections, gallery, notify } = useHotel();
  const [activeTab, setActiveTab] = useState('About');
  const [showPicker, setShowPicker] = useState(null); // idx of slot being picked
  
  // Local temporary states for editing
  const [tempVisibility, setTempVisibility] = useState({ ...homeSections.visibility });
  const [tempContent, setTempContent] = useState({ ...homeContent });
  const [tempFeatures, setTempFeatures] = useState([...homeFeatures]);
  const [tempStats, setTempStats] = useState([...homeSections.stats.items]);
  const [tempReviews, setTempReviews] = useState([...homeSections.testimonials.items]);
  const [tempCta, setTempCta] = useState({ ...homeSections.cta });
  const [tempFeaturedRooms, setTempFeaturedRooms] = useState([...(homeSections.featuredRoomSlugs || [])]);
  const [tempGallery, setTempGallery] = useState([...(homeSections.galleryPhotos || [])]);
  const [tempMosaic, setTempMosaic] = useState([...(homeSections.mosaicPhotos || [])]);
  const [tempMosaicText, setTempMosaicText] = useState({ 
    badge: homeSections.mosaicBadge || '', 
    title: homeSections.mosaicTitle || '' 
  });
  const [tempFeaturedDining, setTempFeaturedDining] = useState(homeSections.featuredDiningSlug || '');
  const [tempCtaImage, setTempCtaImage] = useState(homeSections.ctaImage || '');

  // Collect all photo URLs from the gallery
  const allGalleryPhotos = (gallery || []).map(item => item.image).filter(Boolean);

  const handleSave = () => {
    setHomeSections({
      ...homeSections,
      visibility: tempVisibility,
      stats: { ...homeSections.stats, items: tempStats },
      testimonials: { ...homeSections.testimonials, items: tempReviews },
      cta: tempCta,
      featuredRoomSlugs: tempFeaturedRooms,
      galleryPhotos: tempGallery,
      featuredDiningSlug: tempFeaturedDining,
      mosaicPhotos: tempMosaic,
      mosaicBadge: tempMosaicText.badge,
      mosaicTitle: tempMosaicText.title,
      ctaImage: tempCtaImage
    });
    setHomeContent(tempContent);
    setHomeFeatures(tempFeatures);
    notify('Home Section Configuration Saved Successfully!');
  };

  const tabs = [
    { id: 'About', icon: <Layout size={18} /> },
    { id: 'WhyChooseUS', icon: <Star size={18} /> },
    { id: 'Mosaic', icon: <Grid size={18} /> },
    { id: 'Stats', icon: <BarChart3 size={18} /> },
    { id: 'FeaturedRoom', icon: <Bed size={18} /> },
    { id: 'Testimonial', icon: <MessageSquare size={18} /> },
    { id: 'Gallery', icon: <Camera size={18} /> },
    { id: 'Dining', icon: <Coffee size={18} /> },
    { id: 'CTA', icon: <Megaphone size={18} /> }
  ];

  const VisibilityToggle = ({ section, label }) => (
    <div style={S.vToggleRow}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {tempVisibility[section] ? <Eye size={16} color="#bc9c22" /> : <EyeOff size={16} color="#7a6535" />}
        <span>{label} Section</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '0.65rem', fontWeight: '800', opacity: 0.5 }}>{tempVisibility[section] ? 'ON' : 'OFF'}</span>
        <button 
          className="admin-toggle-control"
          onClick={() => setTempVisibility(prev => ({ ...prev, [section]: !prev[section] }))}
          style={{ 
            ...S.toggleBtn, 
            backgroundColor: tempVisibility[section] ? '#bc9c22' : '#ccc'
          }}
        >
          <div style={{ 
            ...S.toggleDot, 
            transform: tempVisibility[section] ? 'translateX(22px)' : 'translateX(0)',
            backgroundColor: '#fff'
          }} />
        </button>
      </div>
    </div>
  );

  return (
    <div style={S.container}>
      {/* PHOTO PICKER MODAL */}
      {showPicker !== null && (
        <div style={S.modalOverlay}>
          <div style={S.modal}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>Select Photo for Slot {showPicker + 1}</h3>
              <button onClick={() => setShowPicker(null)} style={S.closeBtn}><X size={20} /></button>
            </div>
            <div style={S.pickerGrid}>
              {allGalleryPhotos.length === 0 ? (
                <p style={S.emptyMsg}>No photos found in your albums. Please add photos to your Gallery first.</p>
              ) : (
                allGalleryPhotos.map((url, i) => (
                  <div 
                    key={i} 
                    style={{ ...S.pickerItem, backgroundImage: `url(${url})`, border: tempGallery[showPicker] === url ? '3px solid #bc9c22' : 'none' }}
                    onClick={() => {
                      if (showPicker === 'about') {
                        setTempContent({ ...tempContent, aboutImage: url });
                      } else if (showPicker === 'cta') {
                        setTempCtaImage(url);
                      } else if (typeof showPicker === 'string' && showPicker.startsWith('mosaic_')) {
                        const idx = parseInt(showPicker.split('_')[1]);
                        const n = [...tempMosaic];
                        n[idx] = url;
                        setTempMosaic(n);
                      } else {
                        const n = [...tempGallery];
                        n[showPicker] = url;
                        setTempGallery(n);
                      }
                      setShowPicker(null);
                    }}
                  >
                    {tempGallery[showPicker] === url && (
                      <div style={S.selectedBadge}><Check size={14} color="#fff" /></div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div style={S.header}>
        <h1 style={S.title}>Home Section Manager</h1>
        <button onClick={handleSave} style={S.saveBtn}>
          SAVE ALL CHANGES
        </button>
      </div>

      <div style={S.tabBar}>
        {tabs.map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              ...S.tab, 
              borderBottom: activeTab === tab.id ? '2px solid #bc9c22' : 'none',
              color: activeTab === tab.id ? '#bc9c22' : '#7a6535',
              fontWeight: activeTab === tab.id ? '700' : '500'
            }}
          >
            <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{tab.id}</span>
          </button>
        ))}
      </div>

      <div className="admin-card" style={S.card}>
        {activeTab === 'About' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="about" label="About" />
            <h3 style={S.cardSub}>About Section Content</h3>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <FormGroup label="Intro Badge" value={tempContent.introBadge} onChange={v => setTempContent({...tempContent, introBadge: v})} />
                <FormGroup label="Main Title" value={tempContent.introTitle} onChange={v => setTempContent({...tempContent, introTitle: v})} />
              </div>
              <div style={{ width: '250px' }}>
                <label style={S.label}>Introductory Image</label>
                <div style={{ ...S.galleryPreview, width: '100%', height: '120px', backgroundImage: `url(${tempContent.aboutImage})`, marginBottom: '10px' }}></div>
                <button onClick={() => setShowPicker('about')} style={{ ...S.pickBtn, width: '100%', height: '34px' }}>
                  PICK IMAGE
                </button>
              </div>
            </div>
            <FormGroup label="Description Text" type="textarea" value={tempContent.introDesc} onChange={v => setTempContent({...tempContent, introDesc: v})} />
          </div>
        )}

        {activeTab === 'WhyChooseUS' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="features" label="Why Choose Us" />
            <h3 style={S.cardSub}>Manage Features</h3>
            <div style={S.featuresGrid}>
              {tempFeatures.map((f, i) => (
                <div key={i} style={S.featureEditorCard}>
                  <FormGroup label={`Feature ${i+1} Title`} value={f.title} onChange={v => { const n = [...tempFeatures]; n[i].title = v; setTempFeatures(n); }} />
                  <FormGroup 
                    label="Description" 
                    type="textarea" 
                    value={f.desc} 
                    onChange={v => { const n = [...tempFeatures]; n[i].desc = v; setTempFeatures(n); }} 
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Mosaic' && (
          <div style={S.tabContent}>
            <h3 style={S.cardSub}>"Why Choose Us" Mosaic Gallery</h3>
            <p style={{ color: '#7a6535', fontSize: '0.85rem', marginBottom: '2rem' }}>This mosaic is shown in the "Why Choose Us" section. Select 4 high-quality images.</p>
            
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
              <div style={{ flex: 1 }}>
                <FormGroup label="Mosaic Section Badge" value={tempMosaicText.badge} onChange={v => setTempMosaicText({...tempMosaicText, badge: v})} />
                <FormGroup label="Mosaic Section Title" value={tempMosaicText.title} onChange={v => setTempMosaicText({...tempMosaicText, title: v})} />
              </div>
            </div>

            <div style={S.mosaicManagerGrid}>
              {[0, 1, 2, 3].map(idx => (
                <div key={idx} style={S.gallerySlot}>
                  <div style={{ ...S.galleryPreview, backgroundImage: `url(${tempMosaic[idx]})` }}>
                    {!tempMosaic[idx] && <Camera size={24} color="#bc9c22" opacity={0.3} />}
                  </div>
                  <div style={{ flex: 1, display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                      <FormGroup 
                        label={`Mosaic Image ${idx + 1}`} 
                        value={tempMosaic[idx] || ''} 
                        onChange={v => { const n = [...tempMosaic]; n[idx] = v; setTempMosaic(n); }} 
                      />
                    </div>
                    <button 
                      onClick={() => setShowPicker(`mosaic_${idx}`)}
                      style={{ ...S.pickBtn, height: '34px', width: '100px' }}
                    >
                      PICK IMAGE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Stats' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="stats" label="Milestones Counter" />
            <h3 style={S.cardSub}>Hotel Milestones & Statistics</h3>
            <p style={{ color: '#7a6535', fontSize: '0.85rem', marginBottom: '2rem' }}>Update the numbers and labels shown in the gold statistics bar on the home page.</p>
            
            <div style={S.statsEditorGrid}>
              {tempStats.map((s, i) => (
                <div key={i} style={S.statEditorCard}>
                  <FormGroup 
                    label={`Stat ${i+1} Value (e.g. 10)`} 
                    value={s.value} 
                    onChange={v => { const n = [...tempStats]; n[i].value = v; setTempStats(n); }} 
                  />
                  <FormGroup 
                    label={`Stat ${i+1} Label`} 
                    value={s.label} 
                    onChange={v => { const n = [...tempStats]; n[i].label = v; setTempStats(n); }} 
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'FeaturedRoom' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="rooms" label="Featured Rooms" />
            <h3 style={S.cardSub}>Select 3 Featured Rooms</h3>
            <p style={{ color: '#7a6535', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Choose which three rooms will be showcased on your home page.</p>
            
            <div style={S.roomSelectorGrid}>
              {[0, 1, 2].map(idx => (
                <div key={idx} style={S.formGroup}>
                  <label style={S.label}>Home Page Slot {idx + 1}</label>
                  <select 
                    style={S.input}
                    value={tempFeaturedRooms[idx] || ''}
                    onChange={e => {
                      const n = [...tempFeaturedRooms];
                      n[idx] = e.target.value;
                      setTempFeaturedRooms(n);
                    }}
                  >
                    <option value="">-- Select Room --</option>
                    {Object.entries(rooms || {}).map(([slug, room]) => (
                      <option key={slug} value={slug}>{room.title || slug}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Testimonial' && (
          <div style={S.tabContent}>
            <div style={S.tabHeaderRow}>
              <VisibilityToggle section="reviews" label="Testimonials" />
              <button 
                onClick={() => setTempReviews([...tempReviews, { text: '', author: '', rating: 5 }])}
                style={S.addMoreBtn}
              >
                ADD NEW TESTIMONIAL
              </button>
            </div>

            <h3 style={S.cardSub}>Manage Guest Reviews</h3>
            <div style={S.reviewsGrid}>
              {tempReviews.map((r, i) => (
                <div key={i} style={S.reviewCard}>
                  <div style={S.reviewCardHeader}>
                    <span style={S.reviewIndex}>REVIEW #{i + 1}</span>
                    <button 
                      onClick={() => setTempReviews(tempReviews.filter((_, idx) => idx !== i))}
                      style={S.deleteBtnSmall}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <FormGroup 
                    label="Guest Quote / Description" 
                    type="textarea" 
                    value={r.text} 
                    onChange={v => { const n = [...tempReviews]; n[i].text = v; setTempReviews(n); }} 
                  />
                  
                  <div style={S.dualRow}>
                    <FormGroup 
                      label="Guest Name / Details" 
                      value={r.author} 
                      onChange={v => { const n = [...tempReviews]; n[i].author = v; setTempReviews(n); }} 
                    />
                    <div style={S.formGroup}>
                      <label style={S.label}>Star Rating</label>
                      <div style={S.starRow}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star 
                            key={star}
                            size={18}
                            fill={star <= (r.rating || 5) ? '#bc9c22' : 'transparent'}
                            color={star <= (r.rating || 5) ? '#bc9c22' : '#ddd'}
                            style={{ cursor: 'pointer' }}
                            onClick={() => { const n = [...tempReviews]; n[i].rating = star; setTempReviews(n); }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Gallery' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="gallery" label="Visual Story Gallery" />
            <h3 style={S.cardSub}>Home Page Gallery (6 Images)</h3>
            <p style={{ color: '#7a6535', fontSize: '0.85rem', marginBottom: '2rem' }}>Curate the "Visual Story" by picking photos from your albums or pasting URLs.</p>
            
            <div style={S.galleryManagerGrid}>
              {[0, 1, 2, 3, 4, 5].map(idx => (
                <div key={idx} style={S.gallerySlot}>
                  <div style={{ ...S.galleryPreview, backgroundImage: `url(${tempGallery[idx]})` }}>
                    {!tempGallery[idx] && <Camera size={24} color="#bc9c22" opacity={0.3} />}
                  </div>
                  <div style={{ flex: 1, display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                      <FormGroup 
                        label={`Photo Slot ${idx + 1} URL`} 
                        value={tempGallery[idx] || ''} 
                        onChange={v => { const n = [...tempGallery]; n[idx] = v; setTempGallery(n); }} 
                      />
                    </div>
                    <button 
                      onClick={() => setShowPicker(idx)}
                      style={{ ...S.pickBtn, height: '34px', width: '100px' }}
                      title="Choose from Gallery"
                      className="pick-btn-hover"
                    >
                      PICK FROM GALLERY
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Dining' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="dining" label="Epicurean Dining" />
            <h3 style={S.cardSub}>Select Featured Dining Venue</h3>
            <p style={{ color: '#7a6535', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Choose which restaurant or bar will be spotlighted on the home page.</p>
            
            <div style={S.formGroup}>
              <label style={S.label}>Featured Venue</label>
              <select 
                style={S.input}
                value={tempFeaturedDining}
                onChange={e => setTempFeaturedDining(e.target.value)}
              >
                <option value="">-- Select Venue --</option>
                {Object.entries(dining || {}).map(([slug, venue]) => (
                  <option key={slug} value={slug}>{venue.title || slug}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {activeTab === 'CTA' && (
          <div style={S.tabContent}>
            <VisibilityToggle section="cta" label="Call To Action" />
            <h3 style={S.cardSub}>CTA Content</h3>
            <FormGroup label="CTA Title" value={tempCta.title} onChange={v => setTempCta({...tempCta, title: v})} />
            <FormGroup label="Primary Button Text" value={tempCta.primaryBtnText} onChange={v => setTempCta({...tempCta, primaryBtnText: v})} />
            <FormGroup label="Secondary Button Text" value={tempCta.secondaryBtnText} onChange={v => setTempCta({...tempCta, secondaryBtnText: v})} />

            <div style={{ marginTop: '2rem' }}>
              <label style={S.label}>Background Image</label>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end', marginTop: '0.5rem' }}>
                <div style={{ ...S.galleryPreview, width: '200px', height: '100px', backgroundImage: `url(${tempCtaImage})` }}></div>
                <div style={{ flex: 1 }}>
                  <FormGroup label="Background URL" value={tempCtaImage} onChange={v => setTempCtaImage(v)} />
                </div>
                <button onClick={() => setShowPicker('cta')} style={S.pickBtn}>PICK IMAGE</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const FormGroup = ({ label, value, onChange, type = 'input' }) => (
  <div style={S.formGroup}>
    <label style={S.label}>{label}</label>
    {type === 'textarea' ? (
      <textarea style={S.textarea} value={value} onChange={e => onChange(e.target.value)} />
    ) : (
      <input style={S.input} value={value} onChange={e => onChange(e.target.value)} />
    )}
  </div>
);

const S = {
  container: { padding: '1rem 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.1)', paddingBottom: '1.5rem' },
  title: { fontSize: '1.4rem', color: '#584910', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' },
  saveBtn: { backgroundColor: '#bc9c22', color: '#fff', border: 'none', padding: '0 2rem', height: '34px', fontWeight: 700, cursor: 'pointer', borderRadius: '4px', display: 'flex', alignItems: 'center', fontSize: '0.85rem', letterSpacing: '1px' },
  tabBar: { display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.1)', overflowX: 'auto' },
  tab: { padding: '1rem 0.5rem', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '0.85rem', whiteSpace: 'nowrap', transition: 'all 0.3s' },
  card: { padding: '2rem' },
  tabContent: { animation: 'fadeIn 0.3s ease' },
  vToggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '1.2rem 1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(188,156,34,0.1)', fontSize: '0.9rem', color: '#584910', fontWeight: '700' },
  toggleBtn: { width: '50px', height: '26px', borderRadius: '999px', border: 'none', cursor: 'pointer', padding: '3px', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center' },
  toggleDot: { width: '20px', height: '20px', borderRadius: '999px', transition: 'all 0.3s ease' },
  cardSub: { fontSize: '1rem', color: '#bc9c22', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: '800', letterSpacing: '1px' },
  tabHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  addMoreBtn: { backgroundColor: '#584910', color: '#fff', border: 'none', padding: '0 20px', height: '34px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' },
  reviewsGrid: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  reviewCard: { backgroundColor: '#fff', border: '1px solid rgba(188,156,34,0.1)', borderRadius: '8px', padding: '2rem', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' },
  reviewCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #fcfaf2', paddingBottom: '1rem' },
  reviewIndex: { fontSize: '0.7rem', fontWeight: 800, color: '#bc9c22' },
  deleteBtnSmall: { backgroundColor: 'rgba(239, 68, 68, 0.05)', color: '#EF4444', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' },
  dualRow: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  starRow: { display: 'flex', gap: '4px', marginTop: '4px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', flex: 1 },
  roomSelectorGrid: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  label: { fontSize: '0.7rem', color: '#7a6535', fontWeight: '800', textTransform: 'uppercase' },
  input: { padding: '12px', border: '1px solid rgba(188,156,34,0.15)', borderRadius: '4px', outline: 'none', color: '#584910' },
  textarea: { padding: '12px', border: '1px solid rgba(188,156,34,0.15)', borderRadius: '4px', outline: 'none', color: '#584910', minHeight: '80px', resize: 'vertical' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' },
  featureEditorCard: { padding: '1.5rem', backgroundColor: '#fcfaf2', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.05)' },
  galleryManagerGrid: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  gallerySlot: { display: 'flex', gap: '1.5rem', alignItems: 'center', padding: '1rem', backgroundColor: '#fcfaf2', borderRadius: '8px' },
  galleryPreview: { width: '100px', height: '60px', borderRadius: '4px', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#fff', border: '1px solid rgba(188,156,34,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  pickBtn: { backgroundColor: '#bc9c22', color: '#fff', border: 'none', height: '34px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(188,156,34,0.3)', fontSize: '0.7rem', fontWeight: 800, padding: '0 10px' },
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' },
  modal: { backgroundColor: '#fff', width: '90%', maxWidth: '800px', maxHeight: '80vh', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' },
  modalHeader: { padding: '1.5rem 2rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: '1.2rem', color: '#584910', fontWeight: 700, margin: 0 },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#7a6535' },
  pickerGrid: { padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem', overflowY: 'auto' },
  pickerItem: { height: '100px', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.3s', position: 'relative' },
  selectedBadge: { position: 'absolute', top: '5px', right: '5px', backgroundColor: '#bc9c22', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  emptyMsg: { gridColumn: '1 / -1', textAlign: 'center', color: '#7a6535', padding: '3rem 0' },
  statsEditorGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' },
  statEditorCard: { padding: '1.5rem', backgroundColor: '#fcfaf2', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.05)' },
  mosaicManagerGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }
};

export default HomeSection;
