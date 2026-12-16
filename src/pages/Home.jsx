import React, { useState, useEffect } from 'react';
import {
  Calendar, User, ChevronRight, Award, Coffee, ShieldCheck,
  MapPin, Star, Users, Home as HomeIcon, Waves, Sun, Utensils
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';

const IconRenderer = ({ name, size = 20 }) => {
  const icons = {
    Home: <HomeIcon size={size} />,
    Users: <Users size={size} />,
    Star: <Star size={size} />,
    Award: <Award size={size} />,
    Waves: <Waves size={size} />,
    Sun: <Sun size={size} />,
    Utensils: <Utensils size={size} />,
    Coffee: <Coffee size={size} />,
    ShieldCheck: <ShieldCheck size={size} />,
    MapPin: <MapPin size={size} />
  };
  return icons[name] || <Star size={size} />;
};

const Hero = () => {
  const { slider = [], heroHighlightWords = [] } = useHotel();
  const activeSlides = (slider || []).filter(s => s && s.status === 'active');
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const slidesToRender = activeSlides;

  useEffect(() => {
    if (slidesToRender.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slidesToRender.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slidesToRender.length]);

  if (slidesToRender.length === 0) return null;

  return (
    <header style={styles.hero}>
      {slidesToRender.map((slide, index) => (
        <div
          key={slide.id}
          style={{
            ...styles.heroBackground,
            backgroundImage: slide.image ? `url('${slide.image}')` : 'none',
            opacity: index === current ? 1 : 0,
            transform: index === current ? 'scale(1)' : 'scale(1.1)',
            transition: 'opacity 1.5s ease-in-out, transform 2s ease-in-out'
          }}
        >
          <div style={styles.overlay}></div>
        </div>
      ))}

      <div className="container" style={styles.heroContent}>
        <p className="animate-fade-in" style={styles.subtitle}>{slidesToRender[current].subtitle}</p>
        <h1 className="animate-fade-in delay-1" style={styles.title}>
          {(slidesToRender[current].title || '').split(' ').map((word, i) => (
            <React.Fragment key={i}>
              {heroHighlightWords.includes(word) ? (
                <span style={{ color: 'var(--color-accent)', fontStyle: 'italic' }}>{word} </span>
              ) : (
                word + ' '
              )}
              {(i + 1) % 3 === 0 && <br />}
            </React.Fragment>
          ))}
        </h1>

        <div className="animate-fade-in delay-2 glass booking-bar" style={styles.bookingBar}>
          <div className="booking-item" style={styles.bookingItem}>
            <Calendar size={18} color="var(--color-accent)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={styles.bookingLabel}>Check-In</span>
              <span style={styles.bookingValue}>Select Date</span>
            </div>
          </div>
          <div className="booking-divider" style={styles.bookingDivider}></div>
          <div className="booking-item" style={styles.bookingItem}>
            <Calendar size={18} color="var(--color-accent)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={styles.bookingLabel}>Check-Out</span>
              <span style={styles.bookingValue}>Select Date</span>
            </div>
          </div>
          <div className="booking-divider" style={styles.bookingDivider}></div>
          <div className="booking-item" style={styles.bookingItem}>
            <User size={18} color="var(--color-accent)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={styles.bookingLabel}>Guests</span>
              <span style={styles.bookingValue}>Select guests</span>
            </div>
          </div>
          <button className="btn btn-primary booking-check-btn" style={styles.checkBtn} onClick={() => navigate('/rooms')}>
            BOOK NOW
          </button>
        </div>
      </div>

      {slidesToRender.length > 1 && (
        <div style={styles.dots}>
          {slidesToRender.map((_, i) => (
            <div key={i} onClick={() => setCurrent(i)} style={{ ...styles.dot, width: i === current ? '30px' : '8px', backgroundColor: i === current ? 'var(--color-accent)' : 'rgba(255,255,255,0.3)' }} />
          ))}
        </div>
      )}
    </header>
  );
};

const Home = () => {
  const { rooms, dining, homeContent, homeFeatures, homeSections, settingsLoaded } = useHotel();
  const navigate = useNavigate();
  const [activeReview, setActiveReview] = useState(0);

  const reviews = homeSections.testimonials.items || [];
  const activeRating = Math.max(0, Math.floor(Number(reviews[activeReview]?.rating) || 0));

  useEffect(() => {
    if (reviews.length <= 1) return;
    const timer = setInterval(() => {
      setActiveReview((prev) => (prev + 1) % reviews.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [reviews.length]);

  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal:not(.reveal-visible)');
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach(el => el.classList.add('reveal-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('reveal-visible');
      });
    }, { threshold: 0.05 });

    revealElements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [settingsLoaded, rooms, dining, homeContent, homeFeatures, homeSections]);

  // Featured Rooms Logic (Hand-picked from Admin)
  const allRooms = Object.entries(rooms || {}).map(([slug, room]) => ({ ...room, slug }));
  const selectedSlugs = homeSections.featuredRoomSlugs || [];
  
  // 1. Get the hand-picked rooms first
  let featuredRooms = selectedSlugs
    .map(slug => allRooms.find(r => r.slug === slug))
    .filter(Boolean); // Remove any null/undefined

  // 2. Fallback: If less than 3 are picked, fill with other available rooms
  if (featuredRooms.length < 3) {
    const remainingRooms = allRooms.filter(r => !selectedSlugs.includes(r.slug));
    featuredRooms = [...featuredRooms, ...remainingRooms].slice(0, 3);
  } else {
    // Limit to exactly 3
    featuredRooms = featuredRooms.slice(0, 3);
  }

  const { visibility = {} } = homeSections;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}>
      <Hero />

      {/* 1. ABOUT SECTION */}
      {visibility.about && (
        <section style={styles.section}>
          <div className="container about-grid" style={styles.aboutGrid}>
            <div className="reveal" style={styles.aboutText}>
              <span style={styles.introBadge}>{homeContent.introBadge}</span>
              <h2 style={styles.sectionTitle}>{homeContent.introTitle}</h2>
              <div style={{ ...styles.divider, margin: '1.5rem 0' }}></div>
              <p style={styles.sectionDesc}>{homeContent.introDesc}</p>
              <Link to="/contact" className="btn btn-outline" style={{ marginTop: '2.5rem', borderRadius: '0' }}>OUR HERITAGE</Link>
            </div>
            <div className="reveal delay-1" style={styles.aboutImageWrapper}>
              <div style={{ ...styles.aboutImage, backgroundImage: homeContent.aboutImage ? `url("${homeContent.aboutImage}")` : 'none' }}>
                <div style={styles.imageFrame}></div>
                <div style={styles.imageGlow}></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. STATISTICS BAR */}
      {visibility.stats && (
        <section style={styles.statsSection}>
          <div className="container stats-grid" style={styles.statsGrid}>
            {homeSections.stats.items.map((stat, i) => (
              <React.Fragment key={i}>
                <div className="reveal" style={{ ...styles.statItem, transitionDelay: `${i * 0.1}s` }}>
                  <div style={{ color: 'var(--color-accent)', marginBottom: '10px', opacity: 0.7 }}>
                    <IconRenderer name={stat.type} />
                  </div>
                  <h3 style={styles.statNumber}>{stat.num}</h3>
                  <p style={styles.statLabel}>{stat.label}</p>
                </div>
                {i < homeSections.stats.items.length - 1 && <div className="stat-divider" style={styles.statDivider}></div>}
              </React.Fragment>
            ))}
          </div>
        </section>
      )}

      {/* 3. WHY CHOOSE US */}
      {visibility.features && (
        <section style={{ ...styles.section, backgroundColor: 'var(--color-background)', position: 'relative', overflow: 'hidden' }}>
          <div style={styles.sectionAura}></div>
          <div className="container mosaic-grid" style={styles.mosaicGrid}>
            <div className="reveal mosaic-left" style={styles.mosaicLeft}>
              <div style={styles.tiledGallery}>
                <div style={{ ...styles.tile, ...styles.tile1, backgroundImage: homeSections.mosaicPhotos?.[0] ? `url("${homeSections.mosaicPhotos[0]}")` : 'none' }}><div style={styles.tileFrame}></div></div>
                <div style={{ ...styles.tile, ...styles.tile2, backgroundImage: homeSections.mosaicPhotos?.[1] ? `url("${homeSections.mosaicPhotos[1]}")` : 'none' }}></div>
                <div style={{ ...styles.tile, ...styles.tile3, backgroundImage: homeSections.mosaicPhotos?.[2] ? `url("${homeSections.mosaicPhotos[2]}")` : 'none' }}></div>
                <div style={{ ...styles.tile, ...styles.tile4, backgroundImage: homeSections.mosaicPhotos?.[3] ? `url("${homeSections.mosaicPhotos[3]}")` : 'none' }}><div style={styles.tileGlow}></div></div>
              </div>
            </div>
            <div className="reveal delay-1" style={styles.narrativeRight}>
              <div className="narrative-card" style={styles.narrativeCard}>
                {homeSections.mosaicBadge && <span style={styles.introBadge}>{homeSections.mosaicBadge}</span>}
                <h2 style={styles.sectionTitle}>{homeSections.mosaicTitle}</h2>
                <div style={{ ...styles.divider, margin: '2rem 0', marginLeft: '0' }}></div>
                <div style={styles.narrativeList}>
                  {homeFeatures.slice(0, 4).map((feat, i) => (
                    <div key={i} style={styles.narrativeItem}>
                      <div style={styles.narrativeIconBox}><IconRenderer name={feat.icon} /></div>
                      <div style={styles.narrativeText}>
                        <h4 style={styles.narrativeTitle}>{feat.title}</h4>
                        <p style={styles.narrativeDesc}>{feat.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. FEATURED ROOMS */}
      {visibility.rooms && (
        <section style={{ ...styles.section, backgroundColor: 'var(--color-surface)' }}>
          <div className="container">
            <div className="reveal rooms-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
              <div style={{ textAlign: 'left' }}>
                <span style={styles.introBadge}>The Collections</span>
                <h2 style={styles.sectionTitle}>Masterpiece <span style={{ color: 'var(--color-accent)' }}>Accommodations</span></h2>
              </div>
              <Link to="/rooms" className="view-collection-btn" style={styles.viewAllLink}>
                <span>VIEW THE COLLECTION</span>
                <ChevronRight size={18} />
              </Link>
            </div>
            <div className="rooms-grid" style={styles.roomsGrid}>
              {featuredRooms.map((room, i) => (
                <div key={room.slug} className="reveal glass-hover room-card" style={{ ...styles.roomCard, transitionDelay: `${i * 0.2}s` }} onClick={() => navigate(`/rooms/${room.slug}`)}>
                  <div style={{ ...styles.roomImage, backgroundImage: (room.images?.[0] || room.image) ? `url("${room.images?.[0] || room.image}")` : 'none' }}>
                    {room.price != null && <div style={styles.roomPriceTag}>${room.price}</div>}
                    <div style={styles.roomImageOverlay}></div>
                  </div>
                  <div style={styles.roomContent}>
                    <h3 style={styles.roomTitle}>{room.title}</h3>
                    {(room.size || room.capacity) && (
                      <p style={styles.roomSpecs}>{[room.size, room.capacity].filter(Boolean).join(' • ')}</p>
                    )}
                    {room.description && <p style={styles.roomMiniDesc}>{room.description.substring(0, 80)}...</p>}
                    <div className="room-action" style={styles.roomAction}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className="explore-btn" style={styles.exploreBtn}>EXPLORE DETAILS</span>
                        <ChevronRight size={14} className="explore-arrow" style={styles.exploreArrow} />
                      </div>
                      <div className="btn-line" style={styles.btnLine}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. VISUAL STORY (GALLERY) */}
      {visibility.gallery && (
        <section style={{ ...styles.section, backgroundColor: 'var(--color-background)', paddingTop: '4rem', paddingBottom: '0' }}>
          <div className="container">
            <div className="reveal gallery-header-frame" style={styles.galleryHeaderFrame}>
              <div style={styles.galleryHeaderLeft}>
                <div style={styles.journalHeader}>
                  <div style={styles.journalLine}></div>
                  <span style={styles.journalBadge}>VISUAL STORY</span>
                </div>
                <h2 style={styles.galleryTitle}>Gallery</h2>
              </div>
              <div style={styles.galleryHeaderRight}>
                <Link to="/gallery" className="view-collection-btn" style={styles.viewAllPhotosBtn}>
                  VIEW ALL PHOTOS
                </Link>
              </div>
            </div>
          </div>

          <div className="container">
          <div className="reveal delay-1 visual-story-grid" style={styles.visualStoryGrid}>
            {(() => {
              const photos = homeSections.galleryPhotos || [];
              const areas = [
                '1 / 1 / 2 / 3', '1 / 3 / 2 / 4', '1 / 4 / 2 / 5',
                '2 / 1 / 3 / 2', '2 / 2 / 3 / 4', '2 / 4 / 3 / 5'
              ];
              return photos.slice(0, areas.length).map((photo, i) => (
                <div
                  key={i}
                  className="gallery-tile"
                  style={{
                    ...styles.galleryTile,
                    gridArea: areas[i],
                    backgroundImage: photo ? `url(${photo})` : 'none'
                  }}
                >
                  <div style={styles.tileOverlay}></div>
                </div>
              ));
            })()}
          </div>
        </div>
        </section>
      )}

      {/* 6. GUEST JOURNALS */}
      {visibility.reviews && reviews.length > 0 && (
        <section style={{ ...styles.section, backgroundColor: 'var(--color-background)', position: 'relative', paddingBottom: '2rem' }}>
          <div className="container">
            <div className="reveal" style={styles.journalContainer}>
              <div style={styles.journalHeader}>
                <div style={styles.journalLine}></div>
                <span style={styles.journalBadge}>GUEST REVIEWS</span>
                <div style={styles.journalLine}></div>
              </div>
              <div style={styles.journalContent}>
                <div style={styles.starRowCenter}>
                  {[...Array(activeRating)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={16} 
                      fill="var(--color-accent)" 
                      color="var(--color-accent)" 
                    />
                  ))}
                </div>
                <div style={{ minHeight: '120px' }}>
                  <p key={activeReview} className="reveal-visible animate-fade-in" style={styles.journalQuote}>
                    "{reviews[activeReview].text}"
                  </p>
                </div>
                <div className="animate-fade-in" style={styles.journalAuthor}>— {reviews[activeReview].author}</div>
                <div style={styles.journalPagination}>
                  {reviews.map((_, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        ...styles.pagDot, 
                        width: idx === activeReview ? '25px' : '8px', 
                        backgroundColor: idx === activeReview ? 'var(--color-accent)' : 'rgba(255,255,255,0.2)',
                        transition: 'all 0.5s ease'
                      }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. DINING SECTION */}
      {visibility.dining && (
        <section style={{ ...styles.section, backgroundColor: 'var(--color-surface)', paddingTop: '2rem' }}>
          {(() => {
            const venueSlug = homeSections.featuredDiningSlug;
            const venue = (venueSlug && dining?.[venueSlug]) || Object.values(dining || {})[0];
            
            if (!venue) return null;

            return (
              <div className="container dining-grid" style={styles.diningGrid}>
                <div className="reveal" style={styles.diningImageWrapper}>
                  <div style={{ ...styles.diningPic, backgroundImage: venue.image ? `url("${venue.image}")` : 'none' }}></div>
                </div>
                <div className="reveal delay-1" style={styles.diningText}>
                  {venue.subtitle && <span style={styles.introBadge}>{venue.subtitle}</span>}
                  <h2 style={styles.sectionTitle}>{venue.title.split(' ').map((word, i) => i === venue.title.split(' ').length - 1 ? <span key={i} style={{ color: 'var(--color-accent)', fontStyle: 'italic' }}>{word}</span> : word + ' ')}</h2>
                  {venue.description && <p style={styles.sectionDesc}>{venue.description}</p>}
                  <Link to="/dining" className="btn btn-primary" style={{ marginTop: '2rem', borderRadius: '0' }}>RESERVE A TABLE</Link>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* 8. FINAL CTA */}
      {visibility.cta && (
        <section style={{ ...styles.ctaSection, backgroundImage: homeSections.ctaImage ? `url("${homeSections.ctaImage}")` : 'none' }}>
          <div style={styles.ctaOverlay}>
            <div className="container reveal" style={{ textAlign: 'center' }}>
              <h2 style={styles.ctaTitle} dangerouslySetInnerHTML={{ __html: homeSections.cta.title }}></h2>
              <div className="cta-btn-row" style={styles.ctaButtonRow}>
                <Link to={homeSections.cta.primaryBtnLink} className="btn btn-primary cta-btn" style={styles.ctaBtn}>{homeSections.cta.primaryBtnText}</Link>
                <Link to={homeSections.cta.secondaryBtnLink} className="btn btn-outline cta-btn" style={{ ...styles.ctaBtn, color: 'var(--color-text)', borderColor: 'var(--color-text)' }}>{homeSections.cta.secondaryBtnText}</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

const styles = {
  hero: { position: 'relative', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  heroBackground: { position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 },
  overlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(10,10,10,0.8))', zIndex: 1 },
  heroContent: { textAlign: 'center', zIndex: 10 },
  subtitle: { color: 'var(--color-accent)', letterSpacing: '0.4em', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1.5rem' },
  title: { fontSize: 'clamp(2.5rem, 6vw, 5.5rem)', color: 'var(--color-text)', fontWeight: 300, fontFamily: 'var(--font-heading)' },
  bookingBar: { display: 'flex', alignItems: 'center', padding: '0.5rem', width: '100%', maxWidth: '800px', margin: '0 auto', backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)' },
  bookingItem: { flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', textAlign: 'left' },
  bookingLabel: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 },
  bookingValue: { color: 'var(--color-text)', fontSize: '0.85rem', fontWeight: 500 },
  bookingDivider: { width: '1px', height: '30px', backgroundColor: 'rgba(255,255,255,0.1)' },
  checkBtn: { padding: '1rem 2rem', borderRadius: '0' },
  dots: { position: 'absolute', bottom: '40px', display: 'flex', gap: '12px' },
  dot: { height: '8px', cursor: 'pointer', transition: 'all 0.5s' },
  section: { padding: '5rem 0' },
  introBadge: { color: 'var(--color-accent)', letterSpacing: '4px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' },
  sectionTitle: { fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--color-text)', fontFamily: 'var(--font-heading)', fontWeight: 300, marginTop: '1rem' },
  divider: { width: '80px', height: '1px', backgroundColor: 'var(--color-accent)' },
  sectionDesc: { color: 'var(--color-text-muted)', lineHeight: '1.8', fontSize: '1.1rem' },
  aboutGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6rem', alignItems: 'center' },
  aboutText: { textAlign: 'left' },
  aboutImageWrapper: { position: 'relative' },
  aboutImage: { height: '500px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', zIndex: 2 },
  imageFrame: { position: 'absolute', inset: '20px -20px -20px 20px', border: '2px solid var(--color-accent)', zIndex: 1, opacity: 0.5 },
  imageGlow: { position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', backgroundColor: 'var(--color-accent)', filter: 'blur(80px)', opacity: 0.1 },
  statsSection: { padding: '4rem 0', backgroundColor: 'var(--color-background)', borderTop: '1px solid rgba(255,255,255,0.05)' },
  statsGrid: { display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' },
  statItem: { textAlign: 'center', flex: '1 1 200px' },
  statNumber: { fontSize: '3rem', fontFamily: 'var(--font-heading)', color: 'var(--color-accent)', marginBottom: '0.5rem' },
  statLabel: { fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--color-text-muted)' },
  statDivider: { width: '1px', height: '60px', backgroundColor: 'rgba(255,255,255,0.1)' },
  mosaicGrid: { display: 'flex', gap: '4rem', alignItems: 'center', position: 'relative', zIndex: 2, minHeight: '650px', flexWrap: 'wrap' },
  sectionAura: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '80vw', height: '80vw', background: 'radial-gradient(circle, rgba(200, 165, 107, 0.05) 0%, transparent 70%)', zIndex: 1, pointerEvents: 'none' },
  mosaicLeft: { position: 'relative', flex: '1.2', minWidth: '350px', height: '600px' },
  tiledGallery: { position: 'relative', width: '100%', height: '100%' },
  tile: { position: 'absolute', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '2px', border: '1px solid rgba(255,255,255,0.1)', transition: 'transform 0.6s ease', backgroundColor: 'var(--color-surface-raised)' },
  tile1: { top: '0', left: '0', width: '60%', height: '55%', zIndex: 3 },
  tile2: { top: '10%', right: '0', width: '50%', height: '45%', zIndex: 2 },
  tile3: { bottom: '5%', left: '5%', width: '50%', height: '45%', zIndex: 4 },
  tile4: { bottom: '0', right: '5%', width: '60%', height: '55%', zIndex: 1 },
  tileFrame: { position: 'absolute', top: '-15px', left: '-15px', width: '60px', height: '60px', borderTop: '2px solid var(--color-accent)', borderLeft: '2px solid var(--color-accent)' },
  tileGlow: { position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(200,165,107,0.1), transparent 70%)' },
  narrativeRight: { flex: '1', minWidth: '300px', position: 'relative', zIndex: 5 },
  narrativeCard: { padding: '3.5rem', backgroundColor: 'var(--color-surface-raised)', border: '1px solid rgba(200,165,107,0.2)', borderRadius: '4px' },
  narrativeList: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  narrativeItem: { display: 'flex', gap: '1.2rem', alignItems: 'flex-start', marginBottom: '1.5rem' },
  narrativeIconBox: { width: '45px', height: '45px', borderRadius: '50%', border: '1px solid rgba(200,165,107,0.2)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: 'rgba(200,165,107,0.05)' },
  narrativeText: { flex: 1 },
  narrativeTitle: { fontSize: '1.1rem', color: 'var(--color-text)', fontFamily: 'var(--font-heading)', marginBottom: '0.3rem', letterSpacing: '1px' },
  narrativeDesc: { color: 'var(--color-text-muted)', fontSize: '0.85rem', lineHeight: '1.6' },
  roomsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' },
  roomCard: { backgroundColor: 'var(--color-surface-raised)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', overflow: 'hidden' },
  roomImage: { height: '350px', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', transition: 'transform 0.6s' },
  roomImageOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.8))' },
  roomPriceTag: { position: 'absolute', top: '20px', left: '20px', backgroundColor: 'var(--color-accent)', color: 'var(--color-primary)', padding: '0.5rem 1rem', fontSize: '0.8rem', fontWeight: 700 },
  roomContent: { padding: '2rem', textAlign: 'left' },
  roomTitle: { fontSize: '1.5rem', color: 'var(--color-text)', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem' },
  roomSpecs: { color: 'var(--color-accent)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 },
  roomMiniDesc: { color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginTop: '1rem', marginBottom: '2rem' },
  roomAction: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' },
  exploreBtn: { color: 'var(--color-text)', fontSize: '0.75rem', letterSpacing: '2px', fontWeight: 700, transition: 'all 0.4s ease' },
  exploreArrow: { color: 'var(--color-accent)', opacity: 0, transform: 'translateX(-10px)', transition: 'all 0.4s ease' },
  btnLine: { width: '40px', height: '1.5px', backgroundColor: 'var(--color-accent)', transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)' },
  viewAllLink: { display: 'flex', alignItems: 'center', gap: '12px', padding: '0.8rem 2rem', border: '1px solid var(--color-accent)', color: 'var(--color-text)', textDecoration: 'none', fontSize: '0.75rem', letterSpacing: '3px', fontWeight: 700, textTransform: 'uppercase' },
  galleryHeaderFrame: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  galleryHeaderLeft: { textAlign: 'left' },
  galleryHeaderRight: { paddingBottom: '0px' },
  galleryTitle: { fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: 'var(--color-text)', marginTop: '0', fontWeight: 400, letterSpacing: '0.5px', fontFamily: 'var(--font-body)' },
  viewAllPhotosBtn: { padding: '0.7rem 2rem', border: '1px solid rgba(255,255,255,0.2)', color: 'var(--color-text)', textDecoration: 'none', fontSize: '0.65rem', letterSpacing: '2px', fontWeight: 700, textTransform: 'uppercase' },
  visualStoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridAutoRows: '280px', gap: '4px', backgroundColor: 'var(--color-surface-deep)', borderRadius: '4px', overflow: 'hidden' },
  galleryTile: { backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.6s ease' },
  tileOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)', transition: 'background-color 0.4s' },
  journalContainer: { textAlign: 'center', maxWidth: '900px', margin: '0 auto', padding: '2rem 0' },
  journalHeader: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '2rem' },
  journalLine: { width: '40px', height: '1px', backgroundColor: 'rgba(200, 165, 107, 0.5)' },
  journalBadge: { color: 'var(--color-accent)', fontSize: '0.75rem', letterSpacing: '4px', fontWeight: 600, textTransform: 'uppercase', fontFamily: 'var(--font-body)' },
  journalQuote: { fontSize: 'clamp(1.2rem, 2.5vw, 1.8rem)', fontStyle: 'italic', color: 'var(--color-text)', lineHeight: '1.6', marginBottom: '3rem', fontWeight: 300 },
  journalAuthor: { fontSize: '0.85rem', letterSpacing: '3px', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 },
  journalPagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '4rem' },
  pagDot: { height: '2px', backgroundColor: 'rgba(255,255,255,0.2)' },
  diningGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6rem', alignItems: 'center' },
  diningImageWrapper: { height: '500px', position: 'relative' },
  diningPic: { position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '2px' },
  diningText: { textAlign: 'left' },
  ctaSection: { height: '50vh', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', position: 'relative' },
  ctaOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  ctaTitle: { fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--color-text)', fontFamily: 'var(--font-heading)', marginBottom: '3rem' },
  ctaButtonRow: { display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' },
  ctaBtn: { padding: '1.2rem 3.5rem', borderRadius: '0', letterSpacing: '2px', fontWeight: 700 }
};

export default Home;
