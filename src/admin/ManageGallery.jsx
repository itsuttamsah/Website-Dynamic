import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Image as ImageIcon, X, Edit2, FolderOpen, Save, LayoutGrid } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const ManageGallery = () => {
  const navigate = useNavigate();
  const { gallery, addGalleryItem, galleryHero, setGalleryHero, notify, updateAlbumName, deleteAlbumAndPhotos, customAlbums, addAlbum, API_URL } = useHotel();


  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showAddAlbumModal, setShowAddAlbumModal] = useState(false);
  const [form, setForm] = useState({ title: '', category: '', image: '' });

  const [isNewAlbum, setIsNewAlbum] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [newAlbumNameOnly, setNewAlbumNameOnly] = useState('');
  const [deleteAlbumName, setDeleteAlbumName] = useState(null);
  const [editAlbum, setEditAlbum] = useState(null);
  const [editAlbumNewName, setEditAlbumNewName] = useState('');

  // Derive albums dynamically from both existing photos and explicitly created albums
  const albums = Array.from(new Set([...gallery.map(g => g.category), ...customAlbums])).filter(Boolean);

  const handleHeroSave = () => {
    setGalleryHero(galleryHero);
    notify('Branding changes saved successfully', 'success');
  };

  const handleAdd = () => {
    if (!form.image || (!form.category && !newAlbumName)) {
      notify('Please fill in all required fields', 'error');
      return;
    }

    const finalCategory = isNewAlbum ? newAlbumName : form.category;
    addGalleryItem({ ...form, category: finalCategory });
    setShowForm(false);
    setForm({ title: '', category: '', image: '' });
    setIsNewAlbum(false);
    setNewAlbumName('');
    notify('New photo added to collection', 'success');
  };

  const handleCreateAlbum = () => {
    if (!newAlbumNameOnly.trim()) {
      notify('Please enter a collection name', 'error');
      return;
    }
    addAlbum(newAlbumNameOnly.trim());
    setNewAlbumNameOnly('');
    setShowAddAlbumModal(false);
    notify('New collection created successfully', 'success');
  };

  const handleRenameAlbum = () => {
    if (!editAlbumNewName.trim()) return;
    updateAlbumName(editAlbum, editAlbumNewName.trim());
    setEditAlbum(null);
    notify('Album renamed successfully', 'success');
  };

  const confirmDeleteAlbum = () => {
    deleteAlbumAndPhotos(deleteAlbumName);
    setDeleteAlbumName(null);
    notify('Album and all its photos deleted', 'success');
  };

  return (
    <div className="admin-root" style={S.container}>
      {/* HEADER */}
      <div style={S.header}>
        <div>
          <h2 style={S.title}>Gallery & Media Management</h2>
          <p style={S.subtitle}>Configure your property's visual storytelling and collections</p>
        </div>
      </div>

      {/* TOP CONFIGURATION GRID */}
      <div style={S.heroGrid}>
        <div className="glass" style={S.card}>
          <div style={S.cardTitle}>
            <LayoutGrid size={18} color="#bc9c22" />
            <span>Gallery Page Branding</span>
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Main Hero Title</label>
            <input
              style={S.input}
              value={galleryHero.text}
              onChange={e => setGalleryHero({ ...galleryHero, text: e.target.value })}
              placeholder="e.g. A Visual Journey of Luxury"
            />
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Hero Sub Title</label>
            <input
              style={S.input}
              value={galleryHero.introTitle || ''}
              onChange={e => setGalleryHero({ ...galleryHero, introTitle: e.target.value })}
              placeholder="e.g. Glimpse Into Elegance"
            />
          </div>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-start' }}>
            <button className="admin-hero-btn" onClick={handleHeroSave}>
              SAVE CHANGES
            </button>
          </div>
        </div>

        <div className="glass" style={S.card}>
          <div style={S.cardTitle}>
            <ImageIcon size={18} color="#bc9c22" />
            <span>Hero Background</span>
          </div>
            <div
              className="admin-hero-image-preview"
              onClick={() => document.getElementById('gallery-hero-upload').click()}
              style={S.heroImagePreview}
            >
              {galleryHero.image
                ? <img src={galleryHero.image} alt="Hero" style={S.heroImageImg} />
                : <span className="cell-muted">No image selected</span>}
              <div style={S.heroImageOverlay}>
                <span>{isLoading ? 'Uploading...' : 'Change Background Image'}</span>
              </div>
            </div>
            <input 
              id="gallery-hero-upload"
              type="file" 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file) {
                  try {
                    setIsLoading(true);
                    const blob = await hotelImageToBlob(file);
                    const url = await uploadImageToServer(blob, API_URL);
                    setGalleryHero({ ...galleryHero, image: url });
                    notify('Hero image uploaded successfully');
                  } catch (err) {
                    notify('Upload failed: ' + err.message, 'error');
                  } finally {
                    setIsLoading(false);
                  }
                }
              }}
            />

          <p style={S.helpText}>Recommended size: 1920x1080px for high-resolution displays.</p>
        </div>
      </div>

      {/* ALBUM SECTION */}
      <div style={{ marginTop: '4rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', color: '#584910', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
          Property Collections
        </h3>
        <p style={S.subtitle}>Manage your property's media albums and their contents</p>
      </div>

      <div style={S.albumGrid}>
        {albums.map(album => {
          const firstPhoto = gallery.find(g => g.category === album);
          const photoCount = gallery.filter(g => g.category === album).length;

          return (
            <div key={album} className="glass" style={S.albumCard}>
              <div style={S.albumThumb} onClick={() => navigate(`/admin/gallery/album/${album}`)}>
                {firstPhoto ? (
                  <img src={firstPhoto.image} alt={album} style={S.img} />
                ) : (
                  <div style={S.noPhoto}>
                    <ImageIcon size={40} strokeWidth={1} />
                    <span>Empty Collection</span>
                  </div>
                )}
                <div className="album-card-overlay" style={S.albumOverlay}>
                  <span style={{ color: '#FFF', fontWeight: 800, fontSize: '0.8rem', letterSpacing: '1px' }}>MANAGE COLLECTION</span>
                </div>
              </div>
              <div style={S.albumFooter}>
                <div style={{ flex: 1 }}>
                  <h4 style={S.albumTitle}>{album}</h4>
                  <p style={S.photoCountText}>{photoCount} photos</p>
                </div>
                <div style={S.footerActions}>
                  <button
                    className="admin-action-btn"
                    onClick={() => navigate(`/admin/gallery/album/${album}`)}
                    title="View & Manage"
                  >
                    <FolderOpen size={16} />
                  </button>
                  <button
                    className="admin-action-btn"
                    onClick={() => {
                      setEditAlbum(album);
                      setEditAlbumNewName(album);
                    }}
                    title="Rename"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="admin-action-btn danger"
                    onClick={() => setDeleteAlbumName(album)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <div className="glass" style={S.addAlbumCard} onClick={() => setShowAddAlbumModal(true)}>
          <div style={S.addIconWrap}>
            <Plus size={32} />
          </div>
          <span style={S.addText}>Create New Collection</span>
        </div>
      </div>

      {/* MODALS */}
      {showAddAlbumModal && (
        <div style={S.modalOverlay}>
          <div style={{ ...S.modal, backgroundColor: '#FFF', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ ...S.modalHead, backgroundColor: '#bc9c22', border: 'none' }}>
              <h4 style={{ ...S.modalTitle, color: '#4a3f10', fontWeight: '900' }}>CREATE NEW COLLECTION</h4>
              <button style={{ ...S.closeBtn, color: '#4a3f10' }} onClick={() => setShowAddAlbumModal(false)}><X size={20} /></button>
            </div>
            <div style={{ ...S.modalBody, padding: '3rem 2rem', backgroundColor: '#f8f8f8' }}>
              <div style={S.formGroup}>
                <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem' }}>COLLECTION NAME</label>
                <input
                  style={{ ...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05' }}
                  value={newAlbumNameOnly}
                  onChange={e => setNewAlbumNameOnly(e.target.value)}
                  placeholder="e.g. Wellness Spa"
                />
              </div>
              <div style={{ ...S.modalFooter, border: 'none', paddingTop: 0, marginTop: '3rem' }}>
                <button
                  className="btn-outline"
                  onClick={() => setShowAddAlbumModal(false)}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, borderColor: '#bc9c22', color: '#bc9c22' }}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={handleCreateAlbum}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, backgroundColor: '#bc9c22', color: '#FFF' }}
                >
                  Create Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {showForm && (
        <div style={S.modalOverlay}>
          <div style={{ ...S.modal, backgroundColor: '#FFF', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ ...S.modalHead, backgroundColor: '#bc9c22', border: 'none' }}>
              <h4 style={{ ...S.modalTitle, color: '#4a3f10', fontWeight: '900' }}>ADD NEW PHOTO</h4>
              <button style={{ ...S.closeBtn, color: '#4a3f10' }} onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div style={{ ...S.modalBody, padding: '3rem 2rem', backgroundColor: '#f8f8f8' }}>
              <div style={S.formGroup}>
                <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem' }}>PHOTO TITLE</label>
                <input
                  style={{ ...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05' }}
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Presidential Suite Balcony"
                />
              </div>

              <div style={S.formGroup}>
                <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem' }}>ALBUM TYPE</label>
                <select
                  style={{ ...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05', height: 'auto' }}
                  value={isNewAlbum ? 'NEW' : form.category}
                  onChange={e => {
                    if (e.target.value === 'NEW') {
                      setIsNewAlbum(true);
                    } else {
                      setIsNewAlbum(false);
                      setForm({ ...form, category: e.target.value });
                    }
                  }}
                >
                  <option value="">Select Album</option>
                  {albums.map(a => <option key={a} value={a}>{a}</option>)}
                  <option value="NEW">+ Create New Album</option>
                </select>
              </div>

              {isNewAlbum && (
                <div style={S.formGroup}>
                  <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem' }}>NEW ALBUM NAME</label>
                  <input
                    style={{ ...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05' }}
                    value={newAlbumName}
                    onChange={e => setNewAlbumName(e.target.value)}
                    placeholder="Enter album name..."
                  />
                </div>
              )}

              <div style={S.formGroup}>
                <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem' }}>UPLOAD PHOTO</label>
                <div
                  style={{
                    border: '2px dashed #ddd',
                    padding: '2rem',
                    textAlign: 'center',
                    backgroundColor: '#FFF',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: '0.3s'
                  }}
                  onClick={() => document.getElementById('gallery-file-input').click()}
                  onMouseOver={e => e.currentTarget.style.borderColor = '#bc9c22'}
                  onMouseOut={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  <input
                    id="gallery-file-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        try {
                          setIsLoading(true);
                          const blob = await hotelImageToBlob(file);
                          const url = await uploadImageToServer(blob, API_URL);
                          setForm({ ...form, image: url });
                          notify('Photo uploaded');
                        } catch (err) {
                          notify('Upload failed: ' + err.message, 'error');
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}

                  />
                  <p style={{ color: '#7a6535', fontSize: '0.9rem', margin: 0 }}>
                    {form.image ? 'Change Photo' : 'Click to Select Image from Device'}
                  </p>
                </div>
              </div>

              {form.image && (
                <div style={S.previewThumb}>
                  <img src={form.image} alt="preview" style={S.img} onError={e => e.target.parentElement.style.display = 'none'} />
                </div>
              )}

              <div style={{ ...S.modalFooter, border: 'none', paddingTop: 0, marginTop: '3rem' }}>
                <button
                  className="btn-outline"
                  onClick={() => setShowForm(false)}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, borderColor: '#bc9c22', color: '#bc9c22' }}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={handleAdd}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, backgroundColor: '#bc9c22', color: '#FFF' }}
                >
                  Add Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENAME MODAL */}
      {editAlbum && (
        <div style={S.modalOverlay}>
          <div style={{ ...S.modal, backgroundColor: '#FFF', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ ...S.modalHead, backgroundColor: '#bc9c22', border: 'none' }}>
              <h4 style={{ ...S.modalTitle, color: '#4a3f10', fontWeight: '900' }}>RENAME COLLECTION</h4>
              <button style={{ ...S.closeBtn, color: '#4a3f10' }} onClick={() => setEditAlbum(null)}><X size={20} /></button>
            </div>
            <div style={{ ...S.modalBody, padding: '3rem 2rem', backgroundColor: '#f8f8f8' }}>
              <div style={S.formGroup}>
                <label style={{ ...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '1rem' }}>COLLECTION NAME</label>
                <input
                  style={{ ...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05' }}
                  value={editAlbumNewName}
                  onChange={e => setEditAlbumNewName(e.target.value)}
                />
              </div>
              <div style={{ ...S.modalFooter, border: 'none', paddingTop: 0, marginTop: '3rem' }}>
                <button
                  className="btn-outline"
                  onClick={() => setEditAlbum(null)}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, borderColor: '#bc9c22', color: '#bc9c22' }}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={handleRenameAlbum}
                  style={{ height: '44px', padding: '0 2rem', fontSize: '0.9rem', fontWeight: 800, backgroundColor: '#bc9c22', color: '#FFF' }}
                >
                  Update Name
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteAlbumName && (
        <div style={S.modalOverlay}>
          <div style={{ ...S.confirmModal, backgroundColor: '#FFF', borderRadius: '4px', padding: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={S.alertIcon}>
                <Trash2 size={32} />
              </div>
              <h3 style={{ fontSize: '1.4rem', color: '#584910', marginBottom: '0.8rem', fontWeight: 800 }}>Delete Collection?</h3>
              <p style={{ color: '#7a6535', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                Are you sure you want to delete <strong style={{ color: '#bc9c22' }}>{deleteAlbumName}</strong>? <br />
                All photos in this collection will be permanently removed.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => setDeleteAlbumName(null)} style={S.cancelConfirmBtn}>Cancel</button>
                <button onClick={confirmDeleteAlbum} style={S.deleteConfirmBtn}>Delete Album</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const S = {
  container: { padding: '1rem 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' },
  title: { fontSize: '1.5rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  heroGrid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' },
  card: { padding: '2rem' },
  cardTitle: { fontSize: '0.9rem', color: '#584910', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' },
  formGroup: { marginBottom: '1.5rem' },
  label: { display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#bc9c22', textTransform: 'uppercase', marginBottom: '0.6rem' },
  input: { width: '100%', padding: '10px 12px', backgroundColor: '#FFF', border: '1px solid rgba(188, 156, 34, 0.3)', borderRadius: '2px', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' },
  helpText: { fontSize: '0.75rem', color: '#7a6535', marginTop: '1rem', textAlign: 'center' },
  heroImagePreview: { position: 'relative', width: '100%', height: '200px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(188, 156, 34, 0.1)', cursor: 'pointer' },
  heroImageImg: { width: '100%', height: '100%', objectFit: 'cover' },
  heroImageOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s', color: '#FFF', fontWeight: 600, fontSize: '0.85rem' },

  albumGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' },
  albumCard: { overflow: 'hidden', transition: '0.3s' },
  albumThumb: { height: '200px', position: 'relative', backgroundColor: 'rgba(188,156,34,0.05)', cursor: 'pointer', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: '0.5s' },
  noPhoto: { height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#bc9c22', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700 },
  albumOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s', backdropFilter: 'blur(2px)' },
  footerActions: { display: 'flex', gap: '0.5rem' },
  albumFooter: { padding: '1.2rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderTop: '1px solid rgba(188,156,34,0.08)' },
  albumTitle: { fontSize: '0.9rem', color: '#584910', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' },
  photoCountText: { fontSize: '0.7rem', color: '#bc9c22', margin: '0.1rem 0 0 0', fontWeight: 600 },
  manageLink: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', height: '28px', padding: '0 1rem', backgroundColor: '#bc9c22', color: '#FFF', border: 'none', fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px' },

  addAlbumCard: { minHeight: '300px', border: '2px dashed rgba(188,156,34,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', cursor: 'pointer', transition: '0.3s', backgroundColor: 'rgba(188,156,34,0.02)' },
  addIconWrap: { backgroundColor: 'rgba(188,156,34,0.1)', padding: '1.2rem', borderRadius: '50%', color: '#bc9c22' },
  addText: { fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#bc9c22' },

  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' },
  modal: { width: '100%', maxWidth: '500px', overflow: 'hidden' },
  modalHead: { padding: '1.2rem 1.5rem', backgroundColor: 'rgba(188,156,34,0.05)', borderBottom: '1px solid rgba(188,156,34,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: '1rem', color: '#584910', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#7a6535', cursor: 'pointer' },
  modalBody: { padding: '2rem' },
  previewThumb: { marginTop: '1.5rem', height: '180px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.1)' },
  modalFooter: { display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem', borderTop: '1px solid rgba(188,156,34,0.08)', paddingTop: '1.5rem' },

  confirmModal: { width: '100%', maxWidth: '400px', overflow: 'hidden' },
  alertIcon: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(220,38,38,0.1)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' },
  cancelConfirmBtn: { flex: 1, height: '34px', backgroundColor: '#7a7a7a', color: '#FFF', border: 'none', fontWeight: 700, cursor: 'pointer' },
  deleteConfirmBtn: { flex: 1, height: '34px', backgroundColor: '#dc2626', color: '#FFF', border: 'none', fontWeight: 700, cursor: 'pointer' }
};

// CSS for hover
if (typeof document !== 'undefined') {
  const styleId = 'gallery-styles';
  if (!document.getElementById(styleId)) {
    const styleSheet = document.createElement("style");
    styleSheet.id = styleId;
    styleSheet.innerText = `
      .admin-hero-image-preview:hover div { opacity: 1 !important; }
      div[style*="albumCard"]:hover { transform: translateY(-5px); box-shadow: 0 12px 40px rgba(88,73,16,0.12) !important; }
      div[style*="albumThumb"]:hover .album-card-overlay { opacity: 1 !important; }
      div[style*="albumThumb"]:hover img { transform: scale(1.1); }
      div[style*="addAlbumCard"]:hover { background: rgba(188,156,34,0.06) !important; border-color: rgba(188,156,34,0.4) !important; }
      
      .overlay-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: #FFF;
        border: none;
        color: #bc9c22;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: 0.2s;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .overlay-btn:hover {
        transform: scale(1.1);
        background: #bc9c22;
        color: #FFF;
      }
      .overlay-btn.danger:hover {
        background: #dc2626;
      }
    `;
    document.head.appendChild(styleSheet);
  }
}

export default ManageGallery;
