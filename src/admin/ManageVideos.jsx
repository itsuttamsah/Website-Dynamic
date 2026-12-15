import React, { useState, useRef } from 'react';
import { useHotel } from '../context/HotelContext';
import { Plus, Edit2, Trash2, Video, Play, ExternalLink, X, Upload, CheckCircle, Clock, Tag } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';

const S = {
  header: { marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(88,73,16,0.1)', paddingBottom: '1.5rem' },
  title: { fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0 },
  subtitle: { color: '#7a6535', fontSize: '0.9rem', marginTop: '0.4rem' },
  addBtn: {
    backgroundColor: '#bc9c22', border: 'none',
    color: '#FFF', padding: '0 2rem', borderRadius: '4px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  
  card: { backgroundColor: '#FFF', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.15)', overflow: 'hidden', marginBottom: '3rem', boxShadow: '0 2px 12px rgba(88,73,16,0.04)' },
  cardHeader: { padding: '1.2rem 2rem', backgroundColor: '#fdfbf2', borderBottom: '1px solid rgba(188,156,34,0.1)' },
  cardTitle: { margin: 0, fontSize: '0.85rem', color: '#7a6535', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' },
  cardSubtitle: { margin: '0.3rem 0 0', fontSize: '0.85rem', color: 'var(--admin-text-muted)' },
  cardBody: { padding: '2rem' },
  
  heroEditorGrid: { display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2.5rem' },
  heroPreview: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  previewImg: { 
    height: '240px', borderRadius: '4px', backgroundSize: 'cover', backgroundPosition: 'center',
    position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(188,156,34,0.15)'
  },
  previewOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(44,31,5,0.4)', padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  previewTagline: { color: '#bc9c22', textTransform: 'uppercase', letterSpacing: '3px', fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.5rem' },
  previewTitle: { color: '#fff', margin: 0, fontSize: '1.8rem', fontWeight: 300 },
  uploadBtn: { 
    display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center',
    padding: '0.8rem', border: '1px dashed #bc9c22', borderRadius: '4px',
    color: '#bc9c22', backgroundColor: '#fdfbf2', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', height: '34px'
  },
  
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.2rem' },
  label: { fontSize: '12px', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, marginBottom: '0.2rem' },
  input: { 
    width: '100%', padding: '10px 12px', border: '1px solid rgba(188,156,34,0.3)', borderRadius: '4px',
    fontSize: '14px', outline: 'none', backgroundColor: '#fff', color: '#2c1f05', fontFamily: 'Poppins'
  },
  textarea: { 
    width: '100%', padding: '10px 12px', border: '1px solid rgba(188,156,34,0.3)', borderRadius: '4px',
    fontSize: '14px', outline: 'none', backgroundColor: '#fff', minHeight: '100px', resize: 'vertical', color: '#2c1f05', fontFamily: 'Poppins'
  },
  saveHeroBtn: {
    backgroundColor: '#584910', color: '#fff', border: 'none', borderRadius: '4px',
    padding: '0.8rem 1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.8rem',
    cursor: 'pointer', transition: 'all 0.3s', fontSize: '0.85rem', height: '34px'
  },
  
  videoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' },
  videoCard: { backgroundColor: '#fff', border: '1px solid rgba(188,156,34,0.15)', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(88,73,16,0.04)' },
  videoThumb: { height: '180px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  playOverlay: { width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'rgba(188,156,34,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', backdropFilter: 'blur(4px)' },
  durationBadge: { position: 'absolute', bottom: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.8)', color: '#fff', padding: '2px 8px', borderRadius: '2px', fontSize: '0.7rem', fontWeight: 600 },
  videoCardBody: { padding: '1.2rem' },
  videoCat: { color: '#bc9c22', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' },
  videoTitle: { margin: '0.2rem 0 0.8rem', fontSize: '1rem', color: '#584910', fontWeight: 700, lineHeight: '1.4' },
  actions: { display: 'flex', gap: '0.4rem' },
  actionBtn: { background: '#bc9c22', border: 'none', color: '#FFF', cursor: 'pointer', borderRadius: '4px', padding: '0.4rem', display: 'flex', transition: 'all 0.2s', height: '34px', alignItems: 'center', justifyContent: 'center' },
  videoMeta: { display: 'flex', gap: '1.2rem', borderTop: '1px solid rgba(188,156,34,0.1)', paddingTop: '0.8rem', marginTop: '0.8rem' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#7a6535' },
  videoLink: { color: '#584910', textDecoration: 'underline' },
  
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' },
  modal: { backgroundColor: '#FFF', borderRadius: '4px', width: '100%', maxWidth: '550px', overflow: 'hidden' },
  modalHeader: { padding: '1.2rem 1.5rem', backgroundColor: '#fdfbf2', borderBottom: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: '1.1rem', color: '#584910', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#584910', cursor: 'pointer', opacity: 0.6 },
  modalBody: { padding: '2rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' },
  thumbUpload: { display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem', backgroundColor: '#fdfbf2', borderRadius: '4px', border: '1px solid rgba(188,156,34,0.1)' },
  miniThumb: { width: '80px', height: '50px', borderRadius: '2px', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: 'rgba(188,156,34,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  uploadSmallBtn: { fontSize: '0.75rem', fontWeight: 700, color: '#bc9c22', border: '1px solid #bc9c22', padding: '0 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: '#fff', height: '34px' },
  modalFooter: { marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(188,156,34,0.1)' },
  cancelBtn: { height: '34px', padding: '0 1.5rem', borderRadius: '4px', color: '#fff', backgroundColor: '#7a7a7a', fontWeight: 700, cursor: 'pointer', border: 'none' },
  saveBtn: { height: '34px', backgroundColor: '#bc9c22', color: '#fff', borderRadius: '4px', padding: '0 2rem', fontWeight: 700, cursor: 'pointer', border: 'none' },
  
  confirmModal: { backgroundColor: '#FFF', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', border: '1px solid rgba(188, 156, 34, 0.1)' },
  alertIcon: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' },
  confirmTitle: { fontSize: '1.5rem', color: '#584910', marginBottom: '1.2rem', fontWeight: 700, textAlign: 'center' },
  confirmText: { color: '#7a6535', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2.5rem', textAlign: 'center', padding: '0 2rem' },
  cancelConfirmBtn: { backgroundColor: '#7a7a7a', border: 'none', color: '#FFF', padding: '0 1.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', height: '45px', flex: 1 },
  deleteConfirmBtn: { backgroundColor: '#ef4444', border: 'none', color: '#FFF', padding: '0 1.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', height: '45px', flex: 1 }
};

const ManageVideos = () => {
  const { videos, addVideo, updateVideo, deleteVideo, videosHero, setVideosHero, notify, API_URL } = useHotel();
  
  const [heroTitle, setHeroTitle] = useState(videosHero.text);
  const [heroTagline, setHeroTagline] = useState(videosHero.introTitle);
  const [heroDesc, setHeroDesc] = useState(videosHero.introDesc);
  const [heroImage, setHeroImage] = useState(videosHero.image);
  const [isHeroSaving, setIsHeroSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    videoUrl: '',
    thumbnail: '',
    duration: '',
    category: 'General',
    status: 'active'
  });

  const heroFileRef = useRef(null);
  const thumbFileRef = useRef(null);

  const handleHeroSave = () => {
    setIsHeroSaving(true);
    setVideosHero({
      text: heroTitle,
      introTitle: heroTagline,
      introDesc: heroDesc,
      image: heroImage
    });
    setTimeout(() => {
      setIsHeroSaving(false);
      notify('Video hero settings updated!');
    }, 600);
  };

  const handleOpenModal = (video = null) => {
    if (video) {
      setEditingVideo(video);
      setFormData(video);
    } else {
      setEditingVideo(null);
      setFormData({ title: '', videoUrl: '', thumbnail: '', duration: '', category: 'General', status: 'active' });
    }
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingVideo) {
      updateVideo(editingVideo.id, formData);
      notify('Video updated successfully!');
    } else {
      addVideo(formData);
      notify('New video tour added!');
    }
    setShowModal(true); // Close modal
    setShowModal(false);
  };

  const handleFileUpload = async (e, target) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const blob = await hotelImageToBlob(file);
        const url = await uploadImageToServer(blob, API_URL);
        if (target === 'hero') {
          setHeroImage(url);
          notify('Hero image uploaded. Click Save to apply.');
        } else {
          setFormData({ ...formData, thumbnail: url });
          notify('Thumbnail uploaded.');
        }
      } catch (err) {
        notify('Upload failed: ' + err.message, 'error');
      }
    }
  };

  return (
    <div className="admin-root" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={S.header}>
        <div>
          <h1 style={S.title}>Video Tour Management</h1>
          <p style={S.subtitle}>Configure virtual tours and cinematic property experiences</p>
        </div>
        <button onClick={() => handleOpenModal()} style={S.addBtn}>
          <Plus size={18} /> Add New Video
        </button>
      </div>

      {/* HERO EDITOR CARD */}
      <div style={S.card}>
        <div style={S.cardHeader}>
          <h3 style={S.cardTitle}>Website Page Branding</h3>
        </div>
        <div style={S.cardBody}>
          <div style={S.heroEditorGrid}>
            <div style={S.heroPreview}>
              <div style={{ ...S.previewImg, backgroundImage: `url(${heroImage})` }}>
                <div style={S.previewOverlay}>
                  <span style={S.previewTagline}>{heroTagline}</span>
                  <h2 style={S.previewTitle}>{heroTitle}</h2>
                </div>
              </div>
              <input type="file" ref={heroFileRef} hidden onChange={(e) => handleFileUpload(e, 'hero')} />
              <button onClick={() => heroFileRef.current.click()} style={S.uploadBtn}>
                Update Hero Background
              </button>
            </div>
            <div style={S.heroForm}>
              <div style={S.formGroup}>
                <label style={S.label}>Hero Display Title</label>
                <input value={heroTitle} onChange={e => setHeroTitle(e.target.value)} style={S.input} />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Introductory Tagline</label>
                <input value={heroTagline} onChange={e => setHeroTagline(e.target.value)} style={S.input} />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Page Introduction Text</label>
                <textarea value={heroDesc} onChange={e => setHeroDesc(e.target.value)} style={S.textarea}></textarea>
              </div>
               <button onClick={handleHeroSave} disabled={isHeroSaving} style={S.saveHeroBtn}>
                {isHeroSaving ? 'Updating...' : 'Save Hero Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIDEO GRID */}
      <div style={S.videoGrid}>
        {videos.map(v => (
          <div key={v.id} style={S.videoCard}>
            <div style={{ ...S.videoThumb, backgroundImage: `url(${v.thumbnail})` }}>
              <div style={S.playOverlay}><Play size={24} fill="white" /></div>
              <div style={S.durationBadge}>{v.duration}</div>
            </div>
            <div style={S.videoCardBody}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, paddingRight: '1rem' }}>
                  <span style={S.videoCat}>{v.category}</span>
                  <h4 style={S.videoTitle}>{v.title}</h4>
                </div>
                <div style={S.actions}>
                  <button onClick={() => handleOpenModal(v)} className="admin-action-btn" title="Edit"><Edit2 size={16} /></button>
                  <button onClick={() => setDeleteId(v.id)} className="admin-action-btn danger" title="Delete"><Trash2 size={16} /></button>
                </div>
              </div>
              <div style={S.videoMeta}>
                <div style={S.metaItem}><Clock size={12} /> <span>{v.duration} min</span></div>
                <div style={S.metaItem}><ExternalLink size={12} /> <a href={v.videoUrl} target="_blank" rel="noreferrer" style={S.videoLink}>Watch Now</a></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD/EDIT MODAL */}
      {showModal && (
        <div style={S.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>{editingVideo ? 'Edit Video Tour' : 'New Video Tour'}</h3>
              <button onClick={() => setShowModal(false)} style={S.closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} style={S.modalBody}>
              <div style={S.formGrid}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={S.label}>Video Title</label>
                  <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} style={S.input} placeholder="e.g. Presidential Suite Cinematic Tour" />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={S.label}>Video URL (YouTube/Vimeo)</label>
                  <input required value={formData.videoUrl} onChange={e => setFormData({ ...formData, videoUrl: e.target.value })} style={S.input} placeholder="https://..." />
                </div>
                <div>
                  <label style={S.label}>Category</label>
                  <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} style={S.input}>
                    <option>General</option>
                    <option>Rooms</option>
                    <option>Dining</option>
                    <option>Events</option>
                    <option>Amenities</option>
                  </select>
                </div>
                <div>
                  <label style={S.label}>Duration</label>
                  <input value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} style={S.input} placeholder="02:30" />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={S.label}>Thumbnail Image</label>
                  <div style={S.thumbUpload}>
                    <div style={{ ...S.miniThumb, backgroundImage: `url(${formData.thumbnail})` }}>
                      {!formData.thumbnail && <Video size={20} color="#bc9c22" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <input value={formData.thumbnail} onChange={e => setFormData({ ...formData, thumbnail: e.target.value })} style={{ ...S.input, marginBottom: '0.6rem' }} placeholder="Image URL..." />
                      <input type="file" ref={thumbFileRef} hidden onChange={(e) => handleFileUpload(e, 'thumb')} />
                       <button type="button" onClick={() => thumbFileRef.current.click()} style={S.uploadSmallBtn}>Browse Image</button>
                    </div>
                  </div>
                </div>
              </div>
              <div style={S.modalFooter}>
                <button type="button" onClick={() => setShowModal(false)} style={S.cancelBtn}>Cancel</button>
                <button type="submit" style={S.saveBtn}>{editingVideo ? 'Update Video' : 'Add Video'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div style={S.modalOverlay} onClick={() => setDeleteId(null)}>
          <div style={S.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '2.5rem' }}>
              <div style={S.alertIcon}><Trash2 size={32} /></div>
              <h3 style={S.confirmTitle}>Confirm Deletion</h3>
              <p style={S.confirmText}>Are you sure you want to remove this video tour? This action will permanently remove it from the public website.</p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                 <button onClick={() => setDeleteId(null)} style={{ ...S.cancelConfirmBtn, height: '34px' }}>No, Cancel</button>
                <button onClick={() => { deleteVideo(deleteId); setDeleteId(null); notify('Video removed successfully'); }} style={{ ...S.deleteConfirmBtn, height: '34px' }}>Yes, Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVideos;
