import React, { useState } from 'react';
import { Play, X, Clock, Tag } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const styles = {
  page: { backgroundColor: 'var(--color-background)', color: 'var(--color-text)', minHeight: '100vh', paddingBottom: '10rem' },
  heroSection: { position: 'relative', height: '80vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: '90px' },
  heroBg: { position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', transform: 'scale(1.1)', filter: 'brightness(0.8)' },
  heroContent: { position: 'relative', zIndex: 1, padding: '0 2rem' },
  subtitle: { color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '6px', fontSize: '0.8rem', fontWeight: '700', marginBottom: '1.5rem', display: 'block' },
  title: { fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontFamily: 'var(--font-heading)', marginBottom: '1.5rem', fontWeight: '300' },
  headerDivider: { width: '80px', height: '1px', backgroundColor: 'var(--color-accent)', margin: '0 auto 2.5rem' },
  heroDesc: { maxWidth: '750px', margin: '0 auto', color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', lineHeight: '1.8', fontWeight: '300' },
  
  featuredSection: { marginTop: '-10vh', position: 'relative', zIndex: 10, padding: '0 2rem' },
  featuredCard: {
    width: '100%', height: '550px', backgroundSize: 'cover', backgroundPosition: 'center', 
    borderRadius: '20px', cursor: 'pointer', overflow: 'hidden', position: 'relative',
    boxShadow: '0 40px 80px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)'
  },
  featuredOverlay: { 
    position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 60%)',
    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem'
  },
  playBtnLarge: { 
    width: '100px', height: '100px', borderRadius: '50%', border: '2px solid #fff', 
    display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(200,165,107,0.2)',
    backdropFilter: 'blur(5px)', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)', marginBottom: '3rem'
  },
  featuredContent: { position: 'absolute', bottom: '4rem', left: '4rem', textAlign: 'left' },
  featuredTag: { color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '3px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem', display: 'block' },
  featuredTitle: { fontSize: '3rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', margin: '0 0 1.5rem', fontWeight: 300 },
  featuredMeta: { display: 'flex', gap: '2rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' },
  
  gridSection: { padding: '8rem 2rem 0' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 350px), 1fr))', gap: '3rem' },
  tourCard: { cursor: 'pointer' },
  tourThumb: { 
    width: '100%', height: '240px', backgroundSize: 'cover', backgroundPosition: 'center', 
    borderRadius: '12px', position: 'relative', overflow: 'hidden', marginBottom: '1.5rem',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  thumbOverlay: { 
    position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(0px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'all 0.4s ease'
  },
  playBtnSmall: { 
    width: '60px', height: '60px', borderRadius: '50%', border: '1px solid #fff', 
    display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(0.8)', transition: 'all 0.4s ease'
  },
  duration: { position: 'absolute', bottom: '1rem', right: '1rem', backgroundColor: 'rgba(0,0,0,0.8)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 },
  tourInfo: { textAlign: 'left' },
  tourCat: { color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.5rem', display: 'block' },
  tourTitle: { fontSize: '1.3rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', fontWeight: 300 },
  
  /* Modal */
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.98)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(20px)' },
  modalContent: { position: 'relative', width: '90%', maxWidth: '1200px', height: '70vh', backgroundColor: '#000', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.8)' },
  iframe: { border: 'none' },
  closeBtn: { position: 'absolute', top: '40px', right: '40px', background: 'none', border: 'none', color: 'var(--color-text)', cursor: 'pointer', zIndex: 9001, opacity: 0.6, transition: 'all 0.3s' },
  modalCaption: { position: 'absolute', bottom: '-80px', left: 0, width: '100%', textAlign: 'center' },
  modalCat: { color: 'var(--color-accent)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '5px', marginBottom: '0.5rem', display: 'block' },
  modalTitle: { fontSize: '1.8rem', fontFamily: 'var(--font-heading)', color: 'var(--color-text)', fontWeight: 300 },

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

const S = {
  gridHeading: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', marginBottom: '3.5rem', fontWeight: 300, textAlign: 'center' }
};

const css = `
  .featured-hover:hover .playBtnLarge { transform: scale(1.1); background-color: var(--color-accent); border-color: var(--color-accent); }
  .tour-card-hover:hover .thumbOverlay { opacity: 1; backdrop-filter: blur(5px); }
  .tour-card-hover:hover .playBtnSmall { transform: scale(1); background-color: var(--color-accent); border-color: var(--color-accent); }
  .tour-card-hover:hover .tourTitle { color: var(--color-accent); }
  .close-btn-hover:hover { opacity: 1 !important; transform: rotate(90deg); }

  @media (max-width: 480px) {
    .video-tours-featured-card { height: 420px !important; }
    .video-tours-featured-content {
      left: 1.25rem !important;
      right: 1.25rem !important;
      bottom: 1.5rem !important;
    }
    .video-tours-featured-title {
      font-size: clamp(1.5rem, 8vw, 2rem) !important;
      overflow-wrap: anywhere;
    }
    .video-tours-featured-meta {
      flex-wrap: wrap;
      gap: 0.75rem !important;
    }
    .video-tours-featured-play {
      width: 72px !important;
      height: 72px !important;
      margin-bottom: 2rem !important;
    }
  }
  
  @keyframes scrollDown {
    0% { transform: translateY(-20px); opacity: 0; }
    50% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(20px); opacity: 0; }
  }
`;

const VideoTours = () => {
  const { videos, videosHero } = useHotel();
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Helper to convert YouTube URL to Embed URL
  const getEmbedUrl = (url) => {
    if (!url) return '';
    let videoId = '';
    if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
    else if (url.includes('be/')) videoId = url.split('be/')[1];
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  };

  return (
    <div style={styles.page}>
      <style>{css}</style>

      {/* Video Modal / Player */}
      {selectedVideo && (
        <div style={styles.modalOverlay} onClick={() => setSelectedVideo(null)}>
          <button style={styles.closeBtn} onClick={() => setSelectedVideo(null)} className="close-btn-hover">
            <X size={36} />
          </button>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <iframe 
              width="100%" 
              height="100%" 
              src={getEmbedUrl(selectedVideo.videoUrl)} 
              title={selectedVideo.title}
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              style={styles.iframe}
            ></iframe>
            <div style={styles.modalCaption}>
              <span style={styles.modalCat}>{selectedVideo.category}</span>
              <h3 style={styles.modalTitle}>{selectedVideo.title}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section style={styles.heroSection}>
        <div style={{
          ...styles.heroBg,
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url(${videosHero.image})`,
        }}></div>
        <div className="container" style={styles.heroContent}>
          <span className="animate-fade-in" style={styles.subtitle}>{videosHero.introTitle}</span>
          <h1 className="animate-fade-in" style={{ ...styles.title, animationDelay: '0.2s' }}>{videosHero.text}</h1>
          <div className="animate-fade-in" style={{ ...styles.headerDivider, animationDelay: '0.4s' }}></div>
          <p className="animate-fade-in" style={{ ...styles.heroDesc, animationDelay: '0.6s' }}>
            {videosHero.introDesc}
          </p>
        </div>
        <div className="animate-fade-in" style={styles.scrollIndicator}>
          <div style={styles.scrollLine}></div>
        </div>
      </section>

      {/* Featured Video (First one) */}
      {videos.length > 0 && (
        <section className="container" style={styles.featuredSection}>
          <div 
            style={{...styles.featuredCard, backgroundImage: `url(${videos[0].thumbnail})`}}
            onClick={() => setSelectedVideo(videos[0])}
            className="animate-fade-in featured-hover video-tours-featured-card"
          >
            <div style={styles.featuredOverlay}>
              <div className="video-tours-featured-play" style={styles.playBtnLarge}>
                <Play size={48} fill="white" />
              </div>
              <div className="video-tours-featured-content" style={styles.featuredContent}>
                <span style={styles.featuredTag}>Featured Tour</span>
                <h2 className="video-tours-featured-title" style={styles.featuredTitle}>{videos[0].title}</h2>
                <div className="video-tours-featured-meta" style={styles.featuredMeta}>
                  <span><Clock size={16} /> {videos[0].duration}</span>
                  <span><Tag size={16} /> {videos[0].category}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Video Grid */}
      <section className="container" style={styles.gridSection}>
        <h2 style={S.gridHeading}>Explore More Tours</h2>
        <div style={styles.grid}>
          {videos.slice(1).map((video, index) => (
            <div 
              key={video.id} 
              style={{ ...styles.tourCard, animationDelay: `${0.2 + (index * 0.1)}s` }}
              className="animate-fade-in tour-card-hover"
              onClick={() => setSelectedVideo(video)}
            >
              <div style={{...styles.tourThumb, backgroundImage: `url("${video.thumbnail}")`}}>
                <div style={styles.thumbOverlay}>
                  <div style={styles.playBtnSmall}>
                    <Play size={20} fill="white" />
                  </div>
                </div>
                <span style={styles.duration}>{video.duration}</span>
              </div>
              <div style={styles.tourInfo}>
                <span style={styles.tourCat}>{video.category}</span>
                <h3 style={styles.tourTitle}>{video.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default VideoTours;
