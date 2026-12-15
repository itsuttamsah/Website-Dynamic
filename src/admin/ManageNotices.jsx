import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Plus, Edit2, Trash2, Bell, Eye, EyeOff, Calendar, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';

const ManageNotices = () => {
  const { notices = [], deleteNotice, updateNoticeStatus } = useHotel();

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      deleteNotice(id);
    }
  };

  const handleToggleStatus = (id, currentStatus) => {
    updateNoticeStatus(id, currentStatus === 'active' ? 'inactive' : 'active');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <h1 style={styles.title}>Official Notices</h1>
          <p style={styles.subtitle}>Manage site-wide announcements and alerts</p>
        </div>
        <Link to="/admin/notice/add" className="btn btn-primary" style={styles.addBtn}>
          CREATE NOTICE
        </Link>
      </div>

      <div style={styles.grid}>
        {notices.length > 0 ? notices.map((notice) => (
          <div key={notice.id} className="glass" style={{
            ...styles.card,
            borderLeft: `4px solid ${notice.priority === 'high' ? '#FF4444' : notice.status === 'active' ? '#10B981' : 'rgba(255,255,255,0.1)'}`
          }}>
            <div style={styles.cardHeader}>
              <div style={styles.typeBadge}>
                <Megaphone size={14} />
                <span>{notice.category || 'General'}</span>
              </div>
              <div style={styles.dateInfo}>
                <Calendar size={14} />
                <span>{notice.date}</span>
              </div>
            </div>

            <h3 style={styles.noticeTitle}>{notice.title}</h3>
            <p style={styles.noticeText}>{notice.content.substring(0, 120)}...</p>

            <div style={styles.cardFooter}>
              <div style={styles.statusIndicator}>
                <div style={{
                  ...styles.statusDot,
                  backgroundColor: notice.status === 'active' ? '#10B981' : '#666'
                }}></div>
                <span style={{ color: notice.status === 'active' ? '#10B981' : 'rgba(255,255,255,0.4)' }}>
                  {notice.status.toUpperCase()}
                </span>
              </div>

              <div style={styles.actions}>
                <button
                  onClick={() => handleToggleStatus(notice.id, notice.status)}
                  className="admin-action-btn"
                  title={notice.status === 'active' ? 'Deactivate' : 'Activate'}
                >
                  {notice.status === 'active' ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                <Link to={`/admin/notice/edit/${notice.id}`} className="admin-action-btn" title="Edit">
                  <Edit2 size={18} />
                </Link>
                <button onClick={() => handleDelete(notice.id)} className="admin-action-btn danger" title="Delete">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="glass" style={styles.emptyState}>
            <Bell size={48} color="rgba(255,255,255,0.1)" />
            <p>No notices found. Create your first announcement!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {},
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  titleGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  title: { fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: '#584910' },
  subtitle: { color: '#7a6535', fontSize: '1rem' },
  addBtn: {
    backgroundColor: 'rgb(188, 156, 34)', border: 'none',
    color: 'rgb(255 255 255)', padding: '0rem 2rem', borderRadius: '0px',
    cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    whiteSpace: 'nowrap', flexShrink: 0,
    height: '34px',
    display: 'flex', alignItems: 'center', textDecoration: 'none'
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' },
  card: { padding: '2rem', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '1.5rem', transition: 'transform 0.3s ease', background: 'rgba(255,255,255,0.65)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  typeBadge: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', fontWeight: '700', color: '#584910', textTransform: 'uppercase', letterSpacing: '1px', backgroundColor: 'rgba(188,156,34,0.15)', padding: '0.4rem 0.8rem', borderRadius: '50px' },
  dateInfo: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#7a6535' },
  noticeTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#2c1f05', lineHeight: '1.4' },
  noticeText: { fontSize: '0.95rem', color: '#5a4520', lineHeight: '1.6' },
  cardFooter: { marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  statusIndicator: { display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.75rem', fontWeight: '700' },
  statusDot: { width: '8px', height: '8px', borderRadius: '50%' },
  actions: { display: 'flex', gap: '1rem' },
  actionBtn: { background: 'none', border: 'none', color: '#7a6535', cursor: 'pointer', transition: 'color 0.3s ease', display: 'flex', alignItems: 'center', height: '34px', fontSize: '0.8rem', fontWeight: 600 },
  emptyState: { gridColumn: '1 / -1', padding: '5rem', textAlign: 'center', borderRadius: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', color: '#7a6535', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(188,156,34,0.15)' }
};

export default ManageNotices;
