import React, { useState } from 'react';
import { X, Maximize2, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const Gallery = () => {
  const { gallery, galleryHero } = useHotel();
  const [filter, setFilter] = useState('All');
  const [selectedImg, setSelectedImg] = useState(null);
  const [showAlbums, setShowAlbums] = useState(false);
  
  // Use unique categories from data
  const albumList = [...new Set(gallery.map(item => item.category))];
  const categories = ['All', ...albumList];

  const filteredImages = filter === 'All' 
    ? gallery 
    : gallery.filter(item => item.category === filter);

  const selectedIndex = selectedImg ? filteredImages.findIndex(img => img.id === selectedImg.id) : -1;

  const handleNext = (e) => {
    e.stopPropagation();
    if (selectedIndex < filteredImages.length - 1) {
      setSelectedImg(filteredImages[selectedIndex + 1]);
    } else {
      setSelectedImg(filteredImages[0]);
    }
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    if (selectedIndex > 0) {
      setSelectedImg(filteredImages[selectedIndex - 1]);
    } else {
      setSelectedImg(filteredImages[filteredImages.length - 1]);
    }
  };

  return (
    <div style={styles.page}>
      <style>{css}</style>
      
      {/* Lightbox */}
      {selectedImg && (
        <div style={styles.lightbox} onClick={() => setSelectedImg(null)}>

          
          {filteredImages.length > 1 && (
            <>
              <button style={styles.prevBtn} onClick={handlePrev} className="nav-btn-hover">
                <ChevronLeft size={40} />
              </button>
              <button style={styles.nextBtn} onClick={handleNext} className="nav-btn-hover">
                <ChevronRight size={40} />
              </button>
            </>
          )}

          <div style={styles.lightboxContent} onClick={e => e.stopPropagation()}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button style={styles.closeBtn} onClick={() => setSelectedImg(null)} className="close-btn-hover">
                <X size={24} />
              </button>
              <img src={selectedImg.image} alt={selectedImg.title} style={styles.lightboxImg} />
            </div>
            <div style={styles.lightboxCaption}>
              <span style={styles.lightboxCategory}>{selectedImg.category}</span>
              <h3 style={styles.lightboxTitle}>{selectedImg.title}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section with Parallax Effect */}
      <section style={styles.heroSection}>
        <div style={{
          ...styles.heroBg,
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url(${galleryHero.image})`,
        }}></div>
        <div className="container" style={styles.heroContent}>
          <span className="animate-fade-in" style={styles.subtitle}>{galleryHero.introTitle}</span>
          <h1 className="animate-fade-in" style={{ ...styles.title, animationDelay: '0.2s' }}>{galleryHero.text}</h1>
          <div className="animate-fade-in" style={{ ...styles.headerDivider, animationDelay: '0.4s' }}></div>
          <p className="animate-fade-in" style={{ ...styles.heroDesc, animationDelay: '0.6s' }}>
            {galleryHero.introDesc}
          </p>
        </div>
        <div className="animate-fade-in" style={styles.scrollIndicator}>
          <div style={styles.scrollLine}></div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="container" style={styles.filterSection}>
        <div style={styles.filterTrack}>
          {/* ALL BUTTON */}
          <button 
            onClick={() => { setFilter('All'); setShowAlbums(false); }}
            className="animate-fade-in"
            style={{
              ...styles.filterBtn,
              color: filter === 'All' ? '#FFF' : 'rgba(255,255,255,0.4)',
              backgroundColor: filter === 'All' ? 'var(--color-accent)' : 'rgba(255,255,255,0.03)',
              borderColor: filter === 'All' ? 'var(--color-accent)' : 'rgba(255,255,255,0.1)',
              boxShadow: filter === 'All' ? '0 10px 20px rgba(200,165,107,0.2)' : 'none'
            }}
          >
            All Photos
          </button>

          {/* ALBUMS DROPDOWN TRIGGER */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowAlbums(!showAlbums)}
              className="animate-fade-in"
              style={{
                ...styles.filterBtn,
                animationDelay: '0.9s',
                color: filter !== 'All' || showAlbums ? '#FFF' : 'rgba(255,255,255,0.4)',
                backgroundColor: filter !== 'All' || showAlbums ? 'var(--color-accent)' : 'rgba(255,255,255,0.03)',
                borderColor: filter !== 'All' || showAlbums ? 'var(--color-accent)' : 'rgba(255,255,255,0.1)',
                paddingRight: '3rem',
                minWidth: '160px'
              }}
            >
              {filter === 'All' ? 'Albums' : filter}
              <ChevronDown size={14} style={{ position: 'absolute', right: '1.2rem', top: '50%', transform: `translateY(-50%) rotate(${showAlbums ? '180deg' : '0deg'})`, transition: 'transform 0.3s' }} />
            </button>

            {/* ALBUMS LIST DROPDOWN */}
            {showAlbums && (
              <div style={styles.albumDropdown}>
                {albumList.map((album, i) => (
                  <button 
                    key={album}
                    onClick={() => { setFilter(album); setShowAlbums(false); }}
                    style={{
                      ...styles.dropdownItem,
                      color: filter === album ? 'var(--color-accent)' : '#FFF',
                      borderLeft: filter === album ? '2px solid var(--color-accent)' : '2px solid transparent',
                      animationDelay: `${i * 0.05}s`
                    }}
                    className="dropdown-item-hover animate-fade-in"
                  >
                    {album}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Staggered Masonry Grid */}
      <section className="container" style={styles.masonryWrap}>
        <div style={styles.masonry} className="masonry-grid">
          {filteredImages.map((item, index) => (
            <div 
              key={item.id} 
              className="animate-fade-in masonry-card" 
              style={{ 
                ...styles.masonryItem, 
                animationDelay: `${0.2 + (index % 10) * 0.1}s` 
              }}
              onClick={() => setSelectedImg(item)}
            >
              <div style={styles.imageWrap} className="img-container">
                <img src={item.image} alt={item.title} style={styles.image} className="gallery-img" />
                <div style={styles.overlay} className="img-overlay">
                  <div style={styles.overlayBlur}></div>
                  <Maximize2 size={28} style={styles.zoomIcon} className="zoom-icon" />
                  <div style={styles.overlayContent} className="overlay-info">
                    <span style={styles.imgCat}>{item.category}</span>
                    <h4 style={styles.imgTitle}>{item.title}</h4>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: { backgroundColor: 'var(--color-background)', color: 'var(--color-text)', minHeight: '100vh', paddingBottom: '10rem' },
  heroSection: { position: 'relative', height: '80vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: '90px' },
  heroBg: { position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', transform: 'scale(1.1)', filter: 'brightness(0.8)' },
  heroContent: { position: 'relative', zIndex: 1, padding: '0 2rem' },
  subtitle: { color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '6px', fontSize: '0.8rem', fontWeight: '700', marginBottom: '1.5rem', display: 'block' },
  title: { fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontFamily: 'var(--font-heading)', marginBottom: '1.5rem', fontWeight: '300' },
  headerDivider: { width: '80px', height: '1px', backgroundColor: 'var(--color-accent)', margin: '0 auto 2.5rem' },
  heroDesc: { maxWidth: '750px', margin: '0 auto', color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', lineHeight: '1.8', fontWeight: '300' },
  filterSection: { padding: '5rem 0', display: 'flex', justifyContent: 'center' },
  filterTrack: { display: 'flex', flexWrap: 'wrap', gap: '0.8rem', justifyContent: 'center' },
  filterBtn: {
    padding: '0.7rem 1.8rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px',
    cursor: 'pointer', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
    background: 'none', border: '1px solid', borderRadius: '4px', fontWeight: '600'
  },
  masonryWrap: { maxWidth: '1600px', margin: '0 auto', padding: '0 2rem' },
  masonry: { columnCount: 3, columnGap: '2rem' },
  masonryItem: { marginBottom: '2rem', breakInside: 'avoid', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', position: 'relative' },
  imageWrap: { position: 'relative', overflow: 'hidden', borderRadius: '12px' },
  image: { width: '100%', display: 'block', transition: 'transform 1.2s cubic-bezier(0.2, 0, 0.2, 1)' },
  overlay: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: 0, transition: 'all 0.5s ease', padding: '2rem' },
  overlayBlur: { position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.6)', backdropFilter: 'blur(10px)', transition: 'all 0.5s ease' },
  zoomIcon: { position: 'relative', color: 'var(--color-text)', marginBottom: '1.5rem', transform: 'scale(0.5)', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)' },
  overlayContent: { position: 'relative', transform: 'translateY(20px)', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)', textAlign: 'center' },
  imgCat: { fontSize: '0.7rem', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '0.8rem', display: 'block' },
  imgTitle: { fontSize: '1.5rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', fontWeight: '300' },
  /* Lightbox */
  lightbox: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.98)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(20px)' },
  lightboxContent: { position: 'relative', maxWidth: '1200px', width: '95%', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  closeBtn: { position: 'absolute', top: '15px', right: '15px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', color: 'var(--color-text)', cursor: 'pointer', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', zIndex: 9005, backdropFilter: 'blur(5px)' },
  lightboxImg: { maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 40px 100px rgba(0,0,0,0.8)', display: 'block', margin: '0 auto' },
  lightboxCaption: { marginTop: '2.5rem' },
  lightboxCategory: { color: 'var(--color-accent)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '5px', marginBottom: '1rem', display: 'block' },
  lightboxTitle: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', fontWeight: '300' },
  prevBtn: { position: 'absolute', left: '30px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--color-text)', cursor: 'pointer', padding: '15px', borderRadius: '50%', zIndex: 9001, transition: 'all 0.3s', backdropFilter: 'blur(5px)' },
  nextBtn: { position: 'absolute', right: '30px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--color-text)', cursor: 'pointer', padding: '15px', borderRadius: '50%', zIndex: 9001, transition: 'all 0.3s', backdropFilter: 'blur(5px)' },
  albumDropdown: {
    position: 'absolute', top: '120%', left: '50%', transform: 'translateX(-50%)',
    backgroundColor: 'rgba(20,20,20,0.95)', border: '1px solid rgba(200,165,107,0.2)',
    borderRadius: '8px', padding: '1rem 0', minWidth: '220px', zIndex: 100,
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)', backdropFilter: 'blur(15px)'
  },
  dropdownItem: {
    width: '100%', padding: '0.8rem 1.5rem', textAlign: 'left',
    fontSize: '0.85rem', color: 'var(--color-text)', transition: 'all 0.3s ease',
    textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '500'
  },
  scrollIndicator: {
    position: 'absolute', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
    animationDelay: '1.2s'
  },
  scrollLine: {
    width: '1px', height: '60px', 
    background: 'linear-gradient(to bottom, var(--color-accent), transparent)',
    animation: 'scrollDown 2s infinite ease-in-out'
  }
};

const css = `
  .masonry-card:hover .gallery-img { transform: scale(1.1); }
  .masonry-card:hover .img-overlay { opacity: 1; }
  .masonry-card:hover .zoom-icon { transform: scale(1); }
  .masonry-card:hover .overlay-info { transform: translateY(0); }
  .close-btn-hover:hover { background: rgba(200,165,107,0.8) !important; border-color: var(--color-accent) !important; transform: rotate(90deg); }
  .nav-btn-hover:hover { background: rgba(200,165,107,0.8) !important; border-color: var(--color-accent) !important; }
  .dropdown-item-hover:hover { background-color: rgba(200,165,107,0.1); padding-left: 2rem !important; color: var(--color-accent) !important; }
  
  @keyframes scrollDown {
    0% { transform: translateY(-20px); opacity: 0; }
    50% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(20px); opacity: 0; }
  }

  @media (max-width: 1100px) {
    .masonry-grid { column-count: 2 !important; }
  }
  @media (max-width: 600px) {
    .masonry-grid { column-count: 1 !important; }
  }
`;

export default Gallery;
