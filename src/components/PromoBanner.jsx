import { useState, useEffect } from 'react';
import { useHotel } from '../context/HotelContext';
import { Megaphone, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './PromoBanner.css';
import { sanitizeRichText } from '../utils/sanitizeRichText';

const PromoBanner = () => {
  const { promoBanners } = useHotel();
  const [activeTopBars, setActiveTopBars] = useState([]);
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    if (!promoBanners || !Array.isArray(promoBanners)) return;

    const today = new Date().toISOString().split('T')[0];
    
    // Filter active banners within the valid date range
    const currentActive = promoBanners.filter(banner => {
      return banner.active && today >= banner.startDate && today <= banner.endDate;
    });

    // Handle Top Bars
    setActiveTopBars(currentActive.filter(b => b.type === 'top-bar'));

    // Handle Modals (only show one at a time, the most recent one)
    const activeModals = currentActive.filter(b => b.type === 'modal' || !b.type); // fallback to modal if no type
    if (activeModals.length > 0) {
      // Find the first modal that should be shown based on displayEachTime preference
      const modalToShow = activeModals.reverse().find(modal => {
        if (modal.displayEachTime === true) return true;
        return !sessionStorage.getItem(`promo_seen_${modal.id}`);
      });
      if (modalToShow) {
        setActiveModal(modalToShow);
      }
    }
  }, [promoBanners]);

  const closeTopBar = (id) => {
    setActiveTopBars(prev => prev.filter(b => b.id !== id));
  };

  const closeModal = () => {
    if (activeModal && !activeModal.displayEachTime) {
      sessionStorage.setItem(`promo_seen_${activeModal.id}`, 'true');
    }
    setActiveModal(null);
  };

  return (
    <>
      {/* TOP BARS - STACKED */}
      <div style={styles.topStack}>
        {activeTopBars.map(banner => (
          <div key={banner.id} className="promo-banner__top-bar" style={styles.topBar}>
            <div className="container promo-banner__container" style={styles.container}>
              <div className="promo-banner__content" style={styles.content}>
                <div className="promo-banner__icon" style={styles.iconBox}>
                  <Megaphone size={16} />
                </div>
                <p className="promo-banner__message" style={styles.message}>
                  <strong className="promo-banner__title" style={{ color: 'var(--color-accent)', marginRight: '1rem', textTransform: 'uppercase' }}>{banner.title}</strong>
                  {banner.message}
                </p>
                {banner.link && (
                  <Link to={banner.link} className="promo-banner__link" style={styles.link}>
                    Learn More <ArrowRight size={14} />
                  </Link>
                )}
              </div>
              <button onClick={() => closeTopBar(banner.id)} className="promo-banner__close" style={styles.closeBtn} aria-label="Close announcement">
                <X size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL - SINGLE (Most Recent Unseen) */}
      {activeModal && (
        <div className="promo-banner__overlay" style={styles.modalOverlay} onClick={closeModal}>
          {activeModal.image ? (
            <div className="promo-banner__graphic-modal" style={S.graphicModal} onClick={e => e.stopPropagation()}>
              <button onClick={closeModal} className="promo-banner__graphic-close" style={S.graphicCloseBtn} aria-label="Close promotion">
                <X size={18} strokeWidth={3} />
              </button>
              
              {activeModal.link ? (
                <Link to={activeModal.link} onClick={closeModal} className="promo-banner__graphic-link" style={{ display: 'block', textDecoration: 'none' }}>
                  <div className="promo-banner__graphic-image" style={S.graphicImgWrapper}>
                    <img src={activeModal.image} alt={activeModal.title} style={S.graphicImg} />
                  </div>
                  
                  <div className="promo-banner__graphic-content" style={S.graphicContent}>
                    <h3 className="promo-banner__graphic-title" style={S.graphicTitle}>{activeModal.title}</h3>
                    <div
                      className="promo-banner__graphic-desc promo-banner__rich-description"
                      style={S.graphicDesc}
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(activeModal.description || activeModal.message) }}
                    />
                  </div>
                </Link>
              ) : (
                <>
                  <div className="promo-banner__graphic-image" style={S.graphicImgWrapper}>
                    <img src={activeModal.image} alt={activeModal.title} style={S.graphicImg} />
                  </div>
                  
                  <div className="promo-banner__graphic-content" style={S.graphicContent}>
                    <h3 className="promo-banner__graphic-title" style={S.graphicTitle}>{activeModal.title}</h3>
                    <div
                      className="promo-banner__graphic-desc promo-banner__rich-description"
                      style={S.graphicDesc}
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(activeModal.description || activeModal.message) }}
                    />
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="promo-banner__modal" style={styles.modal} onClick={e => e.stopPropagation()}>
              <button onClick={closeModal} style={S.modalClose}>
                <X size={24} />
              </button>
              <div style={S.modalBody}>
                <div style={S.modalIcon}>
                  <Megaphone size={40} />
                </div>
                <h2 style={S.modalTitle}>{activeModal.title}</h2>
                <div
                  className="promo-banner__rich-description"
                  style={S.modalDesc}
                  dangerouslySetInnerHTML={{ __html: sanitizeRichText(activeModal.description || activeModal.message) }}
                />
                {activeModal.link && (
                  <Link 
                    to={activeModal.link} 
                    onClick={closeModal}
                    className="btn btn-primary" 
                    style={S.modalBtn}
                  >
                    Learn More
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

const S = {
  modalClose: { position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer', opacity: 0.6 },
  modalIcon: { color: 'var(--color-accent)', marginBottom: '2rem', display: 'flex', justifyContent: 'center' },
  modalTitle: { fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', marginBottom: '1.5rem', fontWeight: 300 },
  modalDesc: { color: 'rgba(255,255,255,0.7)', lineHeight: '1.8', marginBottom: '2.5rem', fontSize: '1rem' },
  modalBtn: { padding: '1.2rem 3rem', letterSpacing: '2px', display: 'inline-block' },
  modalBody: { textAlign: 'center' },
  
  graphicModal: {
    position: 'relative',
    width: '90%',
    maxWidth: '600px',
    backgroundColor: 'var(--color-accent)', // Gold background for the bottom
    boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
    borderRadius: '12px',
    overflow: 'hidden'
  },
  graphicCloseBtn: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    width: '32px',
    height: '32px',
    backgroundColor: '#000', // Black circular button
    color: 'var(--color-text)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    borderRadius: '50%',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
  },
  graphicImgWrapper: {
    width: '100%',
    height: '320px',
    display: 'block'
  },
  graphicImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  },
  graphicContent: {
    padding: '1.5rem 2rem',
    textAlign: 'left',
    backgroundColor: 'var(--color-accent)'
  },
  graphicTitle: {
    fontSize: '1.4rem',
    fontFamily: 'var(--font-heading)',
    color: 'var(--color-text)',
    marginBottom: '0.4rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  graphicDesc: {
    color: '#1a1a1a', // Dark text on gold
    lineHeight: '1.5',
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: 500
  }
};

const styles = {
  topStack: {
    position: 'relative',
    zIndex: 1000,
  },
  topBar: {
    backgroundColor: 'var(--color-primary)',
    borderBottom: '1px solid rgba(200, 165, 107, 0.2)',
    padding: '0.8rem 0',
    animation: 'slideDown 0.5s ease-out'
  },
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    flex: 1,
    justifyContent: 'center'
  },
  iconBox: {
    backgroundColor: 'var(--color-accent)',
    color: '#000',
    padding: '0.4rem',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  message: {
    fontSize: '0.9rem',
    color: 'var(--color-text)',
    margin: 0,
    fontWeight: 400
  },
  link: {
    color: 'var(--color-accent)',
    fontSize: '0.85rem',
    fontWeight: 700,
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderBottom: '1px solid var(--color-accent)',
    marginLeft: '1rem',
    transition: 'opacity 0.3s'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-text)',
    cursor: 'pointer',
    opacity: 0.5,
    padding: '0.5rem',
    transition: 'opacity 0.3s'
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(8px)'
  },
  modal: {
    backgroundColor: 'var(--color-surface-raised)',
    border: '1px solid rgba(200, 165, 107, 0.3)',
    borderRadius: '4px',
    width: '90%',
    maxWidth: '500px',
    position: 'relative',
    padding: '4rem 3rem',
    boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
  }
};

export default PromoBanner;
