import React from 'react';
import { Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Globe, Send, Share2, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

const SOCIAL_DEFS = [
  { key: 'facebook',  label: 'Facebook',  Icon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
  )},
  { key: 'instagram', label: 'Instagram', Icon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
  )},
  { key: 'twitter',   label: 'Twitter',   Icon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
  )},
  { key: 'linkedin',  label: 'LinkedIn',  Icon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
  )},
  { key: 'youtube',   label: 'YouTube',   Icon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
  )},
  { key: 'website',   label: 'Website',   Icon: () => <Globe size={18} /> },
];

const Footer = () => {
  const { footerContent } = useHotel();

  // Guard against missing context during initialization
  if (!footerContent) return null;

  const { brandName, brandDesc, contact, socials, newsletterTitle, newsletterDesc, copyright, legalLinks, quickLinks } = footerContent;

  // Only show platforms that have a valid URL
  const visibleSocials = SOCIAL_DEFS.filter(s => socials && socials[s.key] && socials[s.key].trim() !== '');
  const hasContact = contact && [contact.address, contact.phone, contact.email].some(Boolean);
  const hasNewsletter = newsletterTitle || newsletterDesc;

  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.container}>
        <div className="footer-grid" style={styles.grid}>
          {/* Brand Info */}
          {(brandName || brandDesc || visibleSocials.length > 0) && <div style={styles.brandCol}>
            <Link to="/" style={styles.logo}>
              {brandName}
            </Link>
            {brandDesc && <p style={styles.aboutText}>{brandDesc}</p>}
            {visibleSocials.length > 0 && (
              <div style={styles.socialLinks}>
                {visibleSocials.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={socials[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.socialIcon}
                    title={label}
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>}

          {/* Quick Links */}
          {quickLinks?.length > 0 && <div style={styles.col}>
            <h4 style={styles.colTitle}>Quick Links</h4>
            <ul style={styles.linkList}>
              {quickLinks && quickLinks.map((link, idx) => (
                <li key={idx}>
                  <Link to={link.url} style={styles.link}>{link.title}</Link>
                </li>
              ))}
            </ul>
          </div>}

          {/* Contact Info */}
          {hasContact && <div style={styles.col}>
            <h4 style={styles.colTitle}>Get In Touch</h4>
            <div style={styles.contactInfo}>
              {contact.address && <div style={styles.contactItem}>
                <MapPin size={20} color="var(--color-accent)" />
                <span>{contact.address}</span>
              </div>}
              {contact.phone && <div style={styles.contactItem}>
                <Phone size={20} color="var(--color-accent)" />
                <span>{contact.phone}</span>
              </div>}
              {contact.email && <div style={styles.contactItem}>
                <Mail size={20} color="var(--color-accent)" />
                <span>{contact.email}</span>
              </div>}
            </div>
          </div>}

          {/* Newsletter */}
          {hasNewsletter && <div style={styles.col}>
            {newsletterTitle && <h4 style={styles.colTitle}>{newsletterTitle}</h4>}
            {newsletterDesc && <p style={styles.newsletterText}>{newsletterDesc}</p>}
            <div style={styles.newsletterBox}>
              <input type="email" placeholder="Your Email" style={styles.newsletterInput} />
              <button style={styles.newsletterBtn}><ArrowRight size={20} /></button>
            </div>
          </div>}
        </div>

        <div className="footer-bottom" style={styles.bottom}>
          {copyright && <p style={styles.copyright}>{copyright}</p>}
          <div className="footer-bottom-links" style={styles.bottomLinks}>
            {legalLinks && legalLinks.map((link, idx) => (
              <Link key={idx} to={link.url} style={styles.bottomLink}>{link.title}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: 'var(--color-surface-deep)',
    color: 'var(--color-text)',
    padding: '6rem 0 2rem',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.8fr 1fr 1fr',
    gap: '4rem',
    marginBottom: '5rem',
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  logo: {
    fontSize: '1.8rem',
    fontWeight: '700',
    textDecoration: 'none',
    color: 'var(--color-text)',
    fontFamily: 'var(--font-heading)',
    letterSpacing: '2px',
  },
  aboutText: {
    fontSize: '0.95rem',
    lineHeight: '1.7',
    color: 'rgba(255,255,255,0.6)',
  },
  socialLinks: {
    display: 'flex',
    gap: '1rem',
  },
  socialIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-text)',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
    ':hover': {
      backgroundColor: 'var(--color-accent)',
      color: '#000',
    }
  },
  colTitle: {
    fontSize: '1.2rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '2rem',
    position: 'relative',
    paddingBottom: '0.5rem',
    ':after': {
      content: '""',
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: '30px',
      height: '2px',
      backgroundColor: 'var(--color-accent)',
    }
  },
  linkList: {
    listStyle: 'none',
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  link: {
    textDecoration: 'none',
    color: 'rgba(255,255,255,0.6)',
    fontSize: '0.95rem',
    transition: 'all 0.3s ease',
    ':hover': {
      color: 'var(--color-accent)',
      paddingLeft: '5px',
    }
  },
  contactInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  contactItem: {
    display: 'flex',
    gap: '1rem',
    fontSize: '0.95rem',
    color: 'rgba(255,255,255,0.6)',
    lineHeight: '1.5',
  },
  newsletterText: {
    fontSize: '0.95rem',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: '1.5rem',
  },
  newsletterBox: {
    display: 'flex',
    height: '50px',
  },
  newsletterInput: {
    flex: 1,
    padding: '0 1rem',
    backgroundColor: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRight: 'none',
    color: 'var(--color-text)',
    borderRadius: '4px 0 0 4px',
  },
  newsletterBtn: {
    width: '50px',
    backgroundColor: 'var(--color-accent)',
    border: 'none',
    color: '#000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    borderRadius: '0 4px 4px 0',
  },
  bottom: {
    borderTop: '1px solid rgba(255,255,255,0.05)',
    paddingTop: '2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copyright: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.4)',
  },
  bottomLinks: {
    display: 'flex',
    gap: '2rem',
  },
  bottomLink: {
    textDecoration: 'none',
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.4)',
    transition: 'color 0.3s ease',
    ':hover': {
      color: 'var(--color-accent)',
    }
  }
};

export default Footer;
