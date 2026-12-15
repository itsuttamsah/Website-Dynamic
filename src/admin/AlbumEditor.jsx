import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Plus, Trash2, ArrowLeft, Image as ImageIcon, X, Eye, Edit2, Upload, Save, Maximize2, FolderOpen } from 'lucide-react';
import { hotelImageToBlob, uploadImageToServer } from '../utils/imageUtils';


const AlbumEditor = () => {
  const { albumName } = useParams();
  const navigate = useNavigate();
  const { gallery, addGalleryItem, deleteGalleryItem, notify, API_URL } = useHotel();

  
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newPhoto, setNewPhoto] = useState({ title: '', image: '' });

  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [editPhoto, setEditPhoto] = useState(null);

  const albumPhotos = gallery.filter(item => item.category === albumName);

  const handleAddPhoto = () => {
    if (!newPhoto.title || !newPhoto.image) {
      notify('Please provide title and image URL', 'error');
      return;
    }
    addGalleryItem({
      id: Date.now(),
      title: newPhoto.title,
      image: newPhoto.image,
      category: albumName
    });
    setNewPhoto({ title: '', image: '' });
    setShowAddForm(false);
    notify('New photo added to collection', 'success');
  };

  const confirmDelete = () => {
    deleteGalleryItem(deleteId);
    setDeleteId(null);
    notify('Photo removed from collection', 'success');
  };

  const handleUpdatePhoto = () => {
    if (!editPhoto.title || !editPhoto.image) return;
    deleteGalleryItem(editPhoto.id);
    addGalleryItem(editPhoto);
    setEditPhoto(null);
    notify('Photo details updated', 'success');
  };

  return (
    <div className="admin-root" style={S.container}>
      {/* HEADER */}
      <div style={S.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button onClick={() => navigate('/admin/gallery')} style={S.backToListBtn}>
            Back To List
          </button>
          <div>
            <h2 style={S.title}>{albumName} Collection</h2>
            <p style={S.subtitle}>Managing {albumPhotos.length} visual assets in this gallery</p>
          </div>
        </div>
      </div>

      {/* PHOTO GRID */}
      <div style={S.grid}>
        {albumPhotos.map(photo => (
          <div key={photo.id} className="glass" style={S.photoCard}>
            <div style={S.photoThumb} onClick={() => setPreviewPhoto(photo)}>
              <img src={photo.image} alt={photo.title} style={S.img} />
              <div className="photo-card-overlay" style={S.overlay}>
                <span style={{ color: '#FFF', fontWeight: 800, fontSize: '0.75rem', letterSpacing: '1px' }}>VIEW FULL IMAGE</span>
              </div>
            </div>
            <div style={S.photoFooter}>
              <div style={{ flex: 1 }}>
                <span style={S.photoTitle}>{photo.title}</span>
              </div>
              <div style={S.footerActions}>
                <button className="admin-action-btn" onClick={() => setPreviewPhoto(photo)} title="View Large">
                  <Maximize2 size={14} />
                </button>
                <button className="admin-action-btn" onClick={() => setEditPhoto(photo)} title="Edit Details">
                  <Edit2 size={14} />
                </button>
                <button className="admin-action-btn danger" onClick={() => setDeleteId(photo.id)} title="Remove Photo">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}

        <div className="glass" style={S.addPhotoPlaceholder} onClick={() => setShowAddForm(true)}>
          <div style={S.addIconWrap}>
            <Plus size={32} />
          </div>
          <span style={S.addText}>Add Photo</span>
        </div>
      </div>

      {showAddForm && (
        <div style={S.modalOverlay}>
          <div style={{...S.modal, backgroundColor: '#FFF', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'}}>
            <div style={{...S.modalHead, backgroundColor: '#bc9c22', border: 'none'}}>
              <h4 style={{...S.modalTitle, color: '#4a3f10', fontWeight: '900'}}>ADD TO {albumName.toUpperCase()}</h4>
              <button style={{...S.closeBtn, color: '#4a3f10'}} onClick={() => setShowAddForm(false)}><X size={20} /></button>
            </div>
            <div style={{...S.modalBody, padding: '3rem 2rem', backgroundColor: '#f8f8f8'}}>
              <div style={S.formGroup}>
                <label style={{...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem'}}>PHOTO TITLE</label>
                <input 
                  style={{...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05'}} 
                  value={newPhoto.title} 
                  onChange={e => setNewPhoto({...newPhoto, title: e.target.value})}
                  placeholder="e.g. Ocean View Suite"
                />
              </div>
              <div style={S.formGroup}>
                <label style={{...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem'}}>UPLOAD PHOTO</label>
                <div 
                  style={{
                    border: '2px dashed #ddd',
                    padding: '1.5rem',
                    textAlign: 'center',
                    backgroundColor: '#FFF',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: '0.3s'
                  }}
                  onClick={() => document.getElementById('album-add-file-input').click()}
                  onMouseOver={e => e.currentTarget.style.borderColor = '#bc9c22'}
                  onMouseOut={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  <input 
                    id="album-add-file-input"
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
                          setNewPhoto({...newPhoto, image: url});
                          notify('Photo uploaded');
                        } catch (err) {
                          notify('Upload failed: ' + err.message, 'error');
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}

                  />
                  <p style={{ color: '#7a6535', fontSize: '0.85rem', margin: 0 }}>
                    {newPhoto.image ? 'Image Selected' : 'Select Photo from Device'}
                  </p>
                </div>
              </div>
              {newPhoto.image && (
                <div style={S.previewBox}>
                  <img src={newPhoto.image} alt="preview" style={S.img} onError={e => e.target.parentElement.style.display='none'} />
                </div>
              )}
              <div style={{...S.modalFooter, border: 'none', paddingTop: 0, marginTop: '3rem'}}>
                <button 
                  className="btn-outline" 
                  onClick={() => setShowAddForm(false)}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, borderColor: '#bc9c22', color: '#bc9c22' }}
                >
                  Cancel
                </button>
                <button 
                  className="btn-primary" 
                  onClick={handleAddPhoto}
                  style={{ height: '44px', padding: '0 2rem', fontSize: '0.9rem', fontWeight: 800, backgroundColor: '#bc9c22', color: '#FFF' }}
                >
                  Add to Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editPhoto && (
        <div style={S.modalOverlay}>
          <div style={{...S.modal, backgroundColor: '#FFF', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'}}>
            <div style={{...S.modalHead, backgroundColor: '#bc9c22', border: 'none'}}>
              <h4 style={{...S.modalTitle, color: '#4a3f10', fontWeight: '900'}}>EDIT PHOTO DETAILS</h4>
              <button style={{...S.closeBtn, color: '#4a3f10'}} onClick={() => setEditPhoto(null)}><X size={20} /></button>
            </div>
            <div style={{...S.modalBody, padding: '3rem 2rem', backgroundColor: '#f8f8f8'}}>
              <div style={S.formGroup}>
                <label style={{...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem'}}>TITLE</label>
                <input 
                  style={{...S.input, backgroundColor: '#FFFFFF', border: '1px solid #ddd', padding: '15px', fontSize: '1rem', color: '#2c1f05'}} 
                  value={editPhoto.title} 
                  onChange={e => setEditPhoto({...editPhoto, title: e.target.value})}
                />
              </div>
              <div style={S.formGroup}>
                <label style={{...S.label, color: '#bc9c22', fontSize: '0.75rem', fontWeight: 900, marginBottom: '0.8rem'}}>UPDATE PHOTO</label>
                <div 
                  style={{
                    border: '2px dashed #ddd',
                    padding: '1.5rem',
                    textAlign: 'center',
                    backgroundColor: '#FFF',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: '0.3s'
                  }}
                  onClick={() => document.getElementById('album-edit-file-input').click()}
                  onMouseOver={e => e.currentTarget.style.borderColor = '#bc9c22'}
                  onMouseOut={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  <input 
                    id="album-edit-file-input"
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
                          setEditPhoto({...editPhoto, image: url});
                          notify('Photo updated');
                        } catch (err) {
                          notify('Upload failed: ' + err.message, 'error');
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}

                  />
                  <p style={{ color: '#7a6535', fontSize: '0.85rem', margin: 0 }}>
                    {editPhoto.image ? 'Change Selection' : 'Choose New Photo'}
                  </p>
                </div>
              </div>
              <div style={{...S.modalFooter, border: 'none', paddingTop: 0, marginTop: '3rem'}}>
                <button 
                  className="btn-outline" 
                  onClick={() => setEditPhoto(null)}
                  style={{ height: '44px', padding: '0 2.5rem', fontSize: '0.9rem', fontWeight: 800, borderColor: '#bc9c22', color: '#bc9c22' }}
                >
                  Cancel
                </button>
                <button 
                  className="btn-primary" 
                  onClick={handleUpdatePhoto}
                  style={{ height: '44px', padding: '0 2rem', fontSize: '0.9rem', fontWeight: 800, backgroundColor: '#bc9c22', color: '#FFF' }}
                >
                  Update Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewPhoto && (
        <div style={S.lightboxOverlay} onClick={() => setPreviewPhoto(null)}>
          <button style={S.lightboxClose}><X size={32} /></button>
          <div style={S.lightboxContent} onClick={e => e.stopPropagation()}>
            <img src={previewPhoto.image} alt={previewPhoto.title} style={S.lightboxImg} />
            <h4 style={S.lightboxCaption}>{previewPhoto.title}</h4>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteId && (
        <div style={S.modalOverlay}>
          <div style={{...S.confirmModal, backgroundColor: '#FFF', borderRadius: '4px', padding: '2rem'}}>
            <div style={{ textAlign: 'center' }}>
              <div style={S.alertIcon}>
                <Trash2 size={32} />
              </div>
              <h3 style={{ fontSize: '1.4rem', color: '#584910', marginBottom: '0.8rem', fontWeight: 800 }}>Delete Photo?</h3>
              <p style={{ color: '#7a6535', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                Are you sure you want to remove this visual asset? <br/>
                This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => setDeleteId(null)} style={S.cancelConfirmBtn}>Cancel</button>
                <button onClick={confirmDelete} style={S.deleteConfirmBtn}>Delete Photo</button>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid rgba(188,156,34,0.1)', paddingBottom: '1.5rem' },
  backToListBtn: { backgroundColor: '#ff9800', border: 'none', color: '#FFF', padding: '0 2rem', height: '44px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s', fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.5px' },
  title: { fontSize: '1.4rem', color: '#584910', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' },
  photoCard: { overflow: 'hidden' },
  photoThumb: { height: '180px', position: 'relative', overflow: 'hidden', cursor: 'pointer' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: '0.5s' },
  overlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s', backdropFilter: 'blur(2px)' },
  footerActions: { display: 'flex', gap: '0.4rem' },
  photoFooter: { padding: '1rem 1.2rem', backgroundColor: '#fff', borderTop: '1px solid rgba(188,156,34,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  photoTitle: { fontSize: '0.75rem', color: '#584910', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' },
  
  addPhotoPlaceholder: { minHeight: '260px', border: '2px dashed rgba(188,156,34,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', cursor: 'pointer', backgroundColor: 'rgba(188,156,34,0.02)' },
  addIconWrap: { backgroundColor: 'rgba(188,156,34,0.1)', padding: '1rem', borderRadius: '50%', color: '#bc9c22' },
  addText: { fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: '#bc9c22' },

  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' },
  modal: { width: '100%', maxWidth: '450px', overflow: 'hidden' },
  modalHead: { padding: '1.2rem 1.5rem', backgroundColor: 'rgba(188,156,34,0.05)', borderBottom: '1px solid rgba(188,156,34,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: '0.9rem', color: '#584910', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', margin: 0 },
  closeBtn: { background: 'none', border: 'none', color: '#7a6535', cursor: 'pointer' },
  modalBody: { padding: '2rem' },
  formGroup: { marginBottom: '1.5rem' },
  label: { display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#bc9c22', textTransform: 'uppercase', marginBottom: '0.6rem' },
  input: { width: '100%', padding: '10px 12px', backgroundColor: '#FFF', border: '1px solid rgba(188, 156, 34, 0.3)', borderRadius: '2px', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' },
  previewBox: { marginTop: '1rem', height: '150px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.1)' },
  modalFooter: { display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' },

  lightboxOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 10001, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)', padding: '2rem' },
  lightboxClose: { position: 'absolute', top: '2rem', right: '2rem', background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' },
  lightboxContent: { maxWidth: '1100px', width: '100%', textAlign: 'center' },
  lightboxImg: { maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' },
  lightboxCaption: { marginTop: '1.5rem', color: '#FFF', fontSize: '1.2rem', fontWeight: 300, letterSpacing: '1px' },

  confirmModal: { width: '100%', maxWidth: '400px', overflow: 'hidden' },
  alertIcon: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(220,38,38,0.1)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' },
  cancelConfirmBtn: { flex: 1, height: '34px', backgroundColor: '#7a7a7a', color: '#FFF', border: 'none', fontWeight: 700, cursor: 'pointer' },
  deleteConfirmBtn: { flex: 1, height: '34px', backgroundColor: '#dc2626', color: '#FFF', border: 'none', fontWeight: 700, cursor: 'pointer' }
};

// CSS for hover
if (typeof document !== 'undefined') {
  const styleId = 'album-editor-styles';
  if (!document.getElementById(styleId)) {
    const styleSheet = document.createElement("style");
    styleSheet.id = styleId;
    styleSheet.innerText = `
      div[style*="photoCard"]:hover { transform: translateY(-5px); box-shadow: 0 12px 40px rgba(88,73,16,0.12) !important; }
      div[style*="photoThumb"]:hover .photo-card-overlay { opacity: 1 !important; }
      div[style*="photoThumb"]:hover img { transform: scale(1.1); }
      div[style*="addPhotoPlaceholder"]:hover { background: rgba(188,156,34,0.06) !important; border-color: rgba(188,156,34,0.4) !important; }
      button[style*="backToListBtn"]:hover { background: #e68900 !important; transform: scale(1.02); }

      .overlay-btn {
        width: 40px;
        height: 40px;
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

export default AlbumEditor;
