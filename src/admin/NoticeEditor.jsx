import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { ArrowLeft, Save, Megaphone, AlertTriangle, Info } from 'lucide-react';

const NoticeEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notices, addNotice, updateNotice, notify } = useHotel();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General',
    priority: 'low',
    status: 'active',
    date: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Default 7 days
  });

  useEffect(() => {
    if (isEdit) {
      const existing = notices.find(n => n.id === parseInt(id));
      if (existing) setFormData(existing);
    }
  }, [id, notices, isEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEdit) {
      updateNotice(parseInt(id), formData);
    } else {
      addNotice(formData);
    }
    notify(`Notice ${isEdit ? 'updated' : 'published'} successfully!`);
    navigate('/admin/notice');
  };

  const handleReset = () => {
    if (isEdit) {
      const existing = notices.find(n => n.id === parseInt(id));
      if (existing) setFormData(existing);
    } else {
      setFormData({
        title: '',
        content: '',
        category: 'General',
        priority: 'low',
        status: 'active',
        date: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/admin/notice')} style={styles.backBtn}>
        BACK TO NOTICES
      </button>

      <div style={styles.header}>
        <h1 style={styles.title}>{isEdit ? 'Edit Notice' : 'Create New Notice'}</h1>
        <p style={styles.subtitle}>Broadcast information to all website visitors</p>
      </div>

      <form onSubmit={handleSubmit} className="glass" style={styles.form}>
        <div style={styles.formGrid}>
          <div style={styles.mainFields}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Notice Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Scheduled Maintenance"
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Content / Message</label>
              <textarea
                required
                rows={8}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Enter the full message here..."
                style={styles.textarea}
              />
            </div>
          </div>

          <div style={styles.sidebar}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={styles.select}
              >
                <option value="General">General Announcement</option>
                <option value="Maintenance">Maintenance Alert</option>
                <option value="Event">Event Update</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Valid Until (Date)</label>
              <input
                type="date"
                required
                value={formData.validUntil}
                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Priority Level</label>
              <div style={styles.priorityGrid}>
                {['low', 'medium', 'high'].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: p })}
                    style={{
                      ...styles.priorityBtn,
                      backgroundColor: formData.priority === p ? (p === 'high' ? '#dc2626' : '#bc9c22') : 'rgba(88,73,16,0.07)',
                      color: formData.priority === p ? '#fff' : '#584910',
                      border: formData.priority === p ? 'none' : '1px solid rgba(88,73,16,0.15)'
                    }}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.infoCard}>
              <div style={styles.infoHead}>
                <Info size={16} />
                <span>Notice Guidelines</span>
              </div>
              <ul style={styles.infoList}>
                <li>High priority notices will be highlighted.</li>
                <li>Ensure dates are accurate for time-sensitive alerts.</li>
                <li>Clear, concise titles work best for mobile users.</li>
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" onClick={handleReset} style={styles.resetBtn}>
                RESET
              </button>
              <button type="submit" className="btn btn-primary" style={styles.saveBtn}>
                SAVE NOTICE
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {},
  backBtn: {
    backgroundColor: '#ff9b00', border: 'none',
    color: 'rgb(252 251 246)', padding: '0 18px', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    height: '34px',
  },
  header: { marginBottom: '3rem' },
  title: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: '#584910', marginBottom: '0.5rem' },
  subtitle: { color: '#7a6535', fontSize: '1.1rem' },
  form: { padding: '3rem', borderRadius: '25px', border: '1px solid rgba(188,156,34,0.2)', background: 'rgba(255,255,255,0.65)' },
  formGrid: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem' },
  mainFields: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  sidebar: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  label: { fontSize: '0.8rem', textTransform: 'uppercase', color: '#584910', fontWeight: '700', letterSpacing: '1px' },
  input: { padding: '1.2rem', backgroundColor: 'rgba(255,255,255,0.8)', border: '1px solid rgba(88,73,16,0.15)', borderRadius: '12px', color: '#2c1f05', fontSize: '1rem' },
  textarea: { padding: '1.2rem', backgroundColor: 'rgba(255,255,255,0.8)', border: '1px solid rgba(88,73,16,0.15)', borderRadius: '12px', color: '#2c1f05', fontSize: '1rem', resize: 'none', lineHeight: '1.6' },
  select: { padding: '1.2rem', backgroundColor: 'rgba(255,255,255,0.8)', border: '1px solid rgba(88,73,16,0.15)', borderRadius: '12px', color: '#2c1f05', fontSize: '1rem', cursor: 'pointer' },
  priorityGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' },
  priorityBtn: { padding: '0 0.8rem', border: 'none', borderRadius: '0px', fontSize: '0.7rem', fontWeight: '800', cursor: 'pointer', transition: 'all 0.3s ease', height: '34px' },
  infoCard: { padding: '1.5rem', backgroundColor: 'rgba(188,156,34,0.06)', borderRadius: '15px', border: '1px solid rgba(188,156,34,0.18)' },
  infoHead: { display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#584910', fontWeight: '700', fontSize: '0.9rem', marginBottom: '1rem' },
  infoList: { margin: 0, paddingLeft: '1.2rem', color: '#7a6535', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  saveBtn: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1
  },
  resetBtn: {
    backgroundColor: '#7e7e7e', border: 'none',
    color: 'rgb(242 239 239)', padding: '0 20px', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '34px', flex: 0.5
  }
};

export default NoticeEditor;
