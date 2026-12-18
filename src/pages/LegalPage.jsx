import { useHotel } from '../context/HotelContext';
import { useLocation } from 'react-router-dom';
import { sanitizeRichText } from '../utils/sanitizeRichText';

const LegalPage = () => {
  const { legalContent } = useHotel();
  const location = useLocation();
  
  const type = location.pathname.includes('privacy') ? 'privacy' : 'terms';
  const data = legalContent[type];

  return (
    <div style={S.page}>
      <section style={S.hero}>
        <div className="container">
          <h1 style={S.title}>{data.title}</h1>
          <div style={S.divider}></div>
        </div>
      </section>

      <section style={S.contentSection}>
        <div className="container">
          <div style={S.card}>
            <div
              className="legal-rich-content"
              style={S.contentText}
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(data.content) }}
            />
            
            <div style={S.infoBox}>
              <h4 style={S.infoTitle}>Need Clarification?</h4>
              <p style={S.infoText}>If you have any questions about our {data.title.toLowerCase()}, please contact our management team.</p>
              <a href="/contact" style={S.contactLink}>Contact Us</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const S = {
  page: {
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    minHeight: '100vh',
    paddingBottom: '5rem',
  },
  hero: {
    padding: '12rem 0 6rem',
    textAlign: 'center',
    backgroundColor: 'var(--color-surface-deep)',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  title: {
    fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1.5rem',
    fontWeight: '300',
    letterSpacing: '1px',
  },
  divider: {
    width: '80px',
    height: '1px',
    backgroundColor: 'var(--color-accent)',
    margin: '0 auto',
  },
  contentSection: {
    padding: '5rem 0',
  },
  card: {
    backgroundColor: 'var(--color-surface-raised)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '4px',
    padding: '4rem',
    maxWidth: '900px',
    margin: '0 auto',
  },
  contentText: {
    lineHeight: '1.8',
    fontSize: '1.1rem',
    color: 'var(--color-text)',
    whiteSpace: 'pre-line',
  },
  infoBox: {
    marginTop: '4rem',
    padding: '2.5rem',
    backgroundColor: 'rgba(200,165,107,0.05)',
    borderLeft: '4px solid var(--color-accent)',
    borderRadius: '0 4px 4px 0',
  },
  infoTitle: {
    fontSize: '1.2rem',
    color: 'var(--color-accent)',
    marginBottom: '1rem',
    fontFamily: 'var(--font-heading)',
  },
  infoText: {
    color: 'var(--color-text-muted)',
    marginBottom: '1.5rem',
    fontSize: '0.95rem',
  },
  contactLink: {
    color: 'var(--color-text)',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    borderBottom: '1px solid var(--color-accent)',
    paddingBottom: '4px',
    transition: 'opacity 0.2s',
  }
};

export default LegalPage;
