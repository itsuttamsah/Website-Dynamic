import React, { useState, useEffect } from 'react';
import { useHotel } from '../context/HotelContext';
import { X } from 'lucide-react';

const NoticeBanner = () => {
  const { notices = [] } = useHotel();
  const [activeNotice, setActiveNotice] = useState(null);

  useEffect(() => {
    // Show the most recent active notice that hasn't expired
    const today = new Date().toISOString().split('T')[0];
    const active = notices.filter(n => {
      const isActive = n.status === 'active';
      const isNotExpired = !n.validUntil || today <= n.validUntil;
      return isActive && isNotExpired;
    });

    if (active.length > 0) {
      const latest = active[active.length - 1];
      setActiveNotice(latest);
    } else {
      setActiveNotice(null);
    }
  }, [notices]);

  const closeNotice = () => {
    // Note: User requested it to appear on each visit/refresh until expired.
    // So we just close it for the current view, but it will reappear on refresh.
    setActiveNotice(null);
  };

  if (!activeNotice) return null;

  return (
    <div style={styles.overlay} onClick={closeNotice}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button 
          onClick={closeNotice} 
          style={styles.closeBtn}
          onMouseOver={e => {
            e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.1)';
            e.currentTarget.style.transform = 'rotate(90deg)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)';
            e.currentTarget.style.transform = 'rotate(0deg)';
          }}
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        {/* Message Content */}
        <div style={styles.contentArea}>
          <p style={styles.message}>{activeNotice.content}</p>
          <div style={styles.signature}>-Administration</div>
        </div>

        {/* Title & Category Footer */}
        <div style={styles.footer}>
          <h3 style={styles.title}>{activeNotice.title}</h3>
          <p style={styles.category}>{activeNotice.category || 'General Announcements'}</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(5px)',
    padding: '20px'
  },
  modal: {
    width: '100%',
    maxWidth: '650px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    position: 'relative',
    animation: 'scaleUp 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)'
  },
  closeBtn: {
    position: 'absolute',
    top: '1.5rem',
    right: '1.5rem',
    width: '36px',
    height: '36px',
    backgroundColor: 'rgba(0,0,0,0.05)',
    color: '#4b5563',
    border: 'none',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 10,
    transition: 'all 0.2s ease',
    outline: 'none'
  },
  contentArea: {
    padding: '5rem 4rem 3rem 4rem',
    backgroundColor: '#f9fafb', // Cleaner white-gray
    minHeight: '250px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    position: 'relative'
  },
  message: {
    fontSize: '1.2rem',
    color: '#1f2937',
    textAlign: 'center',
    lineHeight: '1.6',
    fontWeight: '400',
    margin: 0,
    fontFamily: 'inherit'
  },
  signature: {
    textAlign: 'right',
    marginTop: '2.5rem',
    fontSize: '1.1rem',
    color: '#374151',
    fontWeight: '500',
    fontStyle: 'normal'
  },
  footer: {
    backgroundColor: '#bc9c22', // Gold background
    padding: '2rem 3rem',
    color: '#fff'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    margin: 0,
    marginBottom: '0.4rem',
    fontFamily: 'var(--font-heading)',
    textTransform: 'capitalize'
  },
  category: {
    fontSize: '1rem',
    fontWeight: '600',
    margin: 0,
    opacity: 0.9,
    letterSpacing: '0.5px'
  }
};

export default NoticeBanner;

