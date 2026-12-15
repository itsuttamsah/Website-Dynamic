import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Plus, Edit2, Trash2, Eye, EyeOff, Sliders } from 'lucide-react';

const ManageSlider = () => {
  const navigate = useNavigate();
  const { slider, deleteSliderItem, notify } = useHotel();
  const [deleteId, setDeleteId] = useState(null);

  const handleEdit = (id) => {
    navigate(`/admin/slider/edit/${id}`);
  };

  const handleAdd = () => {
    navigate('/admin/slider/add');
  };

  return (
    <div style={S.container}>
      <div style={S.header}>
        <div>
          <h1 style={S.title}>Homepage Hero Slider</h1>
          <p style={S.subtitle}>Manage the cinematic background sequences and messaging for the main page</p>
        </div>
        <button onClick={handleAdd} style={S.addBtn}>
          <Plus size={16} style={{ marginRight: '8px' }} /> Add New Slide
        </button>
      </div>

      {slider.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '10rem 0', color: 'var(--admin-text-muted)' }}>
          <Sliders size={64} style={{ opacity: 0.1, marginBottom: '2rem' }} />
          <h3>No slides configured yet</h3>
          <p>Click "Add New Slide" to start building your cinematic homepage experience.</p>
        </div>
      ) : (
        <div style={S.grid}>
          {slider.map(slide => (
            <div key={slide.id} className="admin-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ ...S.slideImg, backgroundImage: `url(${slide.image})` }}>
                <div style={{
                  ...S.statusBadge,
                  backgroundColor: slide.status === 'active' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                  color: '#fff'
                }}>
                  {slide.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                  {slide.status}
                </div>
              </div>
              <div style={S.cardContent}>
                <h4 style={S.slideTitle}>{slide.title}</h4>
                <p style={S.slideSubtitle}>{slide.subtitle}</p>
              </div>
              <div style={S.ctaRow}>
                <div>
                  <span style={S.ctaLabel}>CTA Button</span>
                  <div style={S.ctaText}>{slide.buttonText}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={S.ctaLabel}>Link</span>
                  <div style={{ ...S.ctaText, color: 'var(--admin-primary)', fontSize: '0.8rem' }}>{slide.buttonLink}</div>
                </div>
              </div>
              <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '0.6rem', borderTop: '1px solid var(--admin-border)', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => handleEdit(slide.id)}
                  className="admin-action-btn"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => setDeleteId(slide.id)}
                  className="admin-action-btn danger"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div style={S.modalOverlay} onClick={() => setDeleteId(null)}>
          <div className="admin-card" style={{ maxWidth: '400px', width: '100%', backdropFilter: 'blur(10px)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={S.alertIcon}><Trash2 size={32} /></div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.2rem', fontWeight: 700 }}>Remove Slide?</h3>
              <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2.5rem' }}>Are you sure you want to remove this cinematic slide from the homepage? This action will immediately update the live website.</p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => setDeleteId(null)} style={{ padding: '0 1.5rem', borderRadius: '4px', color: '#fff', backgroundColor: '#7a7a7a', fontWeight: 700, cursor: 'pointer', border: 'none', flex: 1, height: '34px' }}>No, Keep It</button>
                <button onClick={() => { deleteSliderItem(deleteId); setDeleteId(null); notify('Slider item removed'); }} className="btn-primary" style={{ flex: 1, height: '34px', backgroundColor: '#ef4444' }}>Yes, Remove</button>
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
  header: { marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(188,156,34,0.1)', paddingBottom: '1.5rem' },
  title: { fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  addBtn: { backgroundColor: '#bc9c22', color: '#fff', border: 'none', padding: '0 1.5rem', height: '34px', borderRadius: '0px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2.5rem' },
  slideImg: { height: '220px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' },
  statusBadge: { position: 'absolute', top: '15px', left: '15px', padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.4rem', backdropFilter: 'blur(8px)' },
  cardContent: { padding: '1.8rem' },
  slideTitle: { fontSize: '1.1rem', color: '#584910', fontWeight: 700, margin: '0 0 0.6rem' },
  slideSubtitle: { color: '#7a6535', fontSize: '0.85rem', marginBottom: '0', lineHeight: '1.6' },
  ctaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(188, 156, 34, 0.05)', padding: '1rem 1.8rem', borderTop: '1px solid rgba(188,156,34,0.1)' },
  ctaLabel: { fontSize: '0.7rem', color: '#bc9c22', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' },
  ctaText: { color: '#584910', fontWeight: 700, fontSize: '0.9rem', marginTop: '0.2rem' },
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' },
  alertIcon: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }
};

export default ManageSlider;
