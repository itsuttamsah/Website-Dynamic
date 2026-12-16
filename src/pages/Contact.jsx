import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const Contact = () => {
  const { contactHero, addMessage, notify, emailSettings, addReplyToMessage, footerContent, companyDetails } = useHotel();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.message.trim()) {
      notify('Please enter a message.', 'error');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await addMessage({
        name: formData.name.trim() || 'Guest',
        email: formData.email.trim() || 'No Email Provided',
        phone: formData.phone.trim() || 'N/A', 
        subject: formData.subject.trim() || 'General Inquiry',
        message: formData.message,
      });
      
      setIsSent(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      
      // Reset success message after 5 seconds
      setTimeout(() => setIsSent(false), 5000);
    } catch (error) {
      notify('Something went wrong. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* CINEMATIC HERO SECTION */}
      <section style={{...styles.hero, backgroundImage: `url("${contactHero.image}")`}}>
        <div style={styles.heroOverlay}>
          <div className="container" style={styles.heroContent}>
            <h1 className="page-hero-title" style={styles.heroTitle}>{contactHero.text}</h1>
          </div>
        </div>
      </section>
      
      <section style={styles.introSection}>
        <div className="container">
          <div style={styles.introLeft}>
            <h2 style={styles.sectionTitle}>{contactHero.introTitle}</h2>
            <p style={styles.sectionDesc}>{contactHero.introDesc}</p>
          </div>
        </div>
      </section>

      <section className="container contact-grid" style={styles.contentGrid}>
        {/* Contact Info */}
        <div style={styles.infoCol}>
          <h2 style={styles.sectionTitle}>Visit Us</h2>
          <p style={styles.description}>
            {contactHero.introDesc}
          </p>

          <div style={styles.infoItems}>
            <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <MapPin size={24} color="var(--color-accent)" />
              </div>
              <div>
                <h4 style={styles.infoLabel}>Our Location</h4>
                <p style={styles.infoValue}>{footerContent?.contact?.address || companyDetails?.address}</p>
              </div>
            </div>

            <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <Phone size={24} color="var(--color-accent)" />
              </div>
              <div>
                <h4 style={styles.infoLabel}>Phone Number</h4>
                <p style={styles.infoValue}>{footerContent?.contact?.phone || companyDetails?.phone}</p>
              </div>
            </div>

            <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <Mail size={24} color="var(--color-accent)" />
              </div>
              <div>
                <h4 style={styles.infoLabel}>Email Address</h4>
                <p style={styles.infoValue}>{footerContent?.contact?.email || companyDetails?.email}</p>
              </div>
            </div>

            {companyDetails?.businessHours && <div style={styles.infoItem}>
              <div style={styles.iconBox}>
                <Clock size={24} color="var(--color-accent)" />
              </div>
              <div>
                <h4 style={styles.infoLabel}>Reception Hours</h4>
                <p style={styles.infoValue}>{companyDetails.businessHours}</p>
              </div>
            </div>}
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-col" style={styles.formCol}>
          <h2 style={styles.sectionTitle}>Send a Message</h2>
          <form style={styles.form} onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your name" 
                style={styles.input} 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address</label>
              <input 
                type="email" 
                placeholder="you@example.com" 
                style={styles.input} 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Contact No</label>
              <input 
                type="tel" 
                placeholder="Phone number with country code" 
                style={styles.input} 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Subject</label>
              <input 
                type="text" 
                placeholder="Reservation Inquiry" 
                style={styles.input} 
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Message</label>
              <textarea 
                placeholder="How can we help you?" 
                style={styles.textarea}
                required
                value={formData.message}
                onChange={e => setFormData({...formData, message: e.target.value})}
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{...styles.submitBtn, opacity: isSubmitting ? 0.7 : 1}}
              disabled={isSubmitting}
            >
              <Send size={18} style={{ marginRight: '0.8rem' }} />
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
            
            {isSent && (
              <div style={styles.successMsg}>
                Message sent successfully!
              </div>
            )}
          </form>
        </div>
      </section>

    </div>
  );
};

const styles = {
  page: {
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    paddingBottom: '5rem',
    minHeight: '100vh',
  },
  hero: {
    height: '85vh',
    minHeight: '400px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed', 
  },
  heroOverlay: {
    height: '100%',
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  heroContent: { maxWidth: '800px', padding: '0 2rem' },
  heroTitle: { fontSize: 'clamp(2rem, 8vw, 4.5rem)', fontFamily: 'var(--font-heading)', margin: 0, lineHeight: '1.1', color: 'var(--color-text)' },

  introSection: { padding: '5rem 0', backgroundColor: 'var(--color-surface)', marginBottom: '4rem' },
  introLeft: { maxWidth: '800px', margin: '0 auto', textAlign: 'center' },
  sectionTitle: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', marginBottom: '1.2rem', color: 'var(--color-text)' },
  sectionDesc: { fontSize: '1.1rem', color: 'var(--color-text-muted)', lineHeight: '1.8' },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '4rem',
    alignItems: 'start',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  sectionTitle: {
    fontSize: '2.2rem',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1rem',
  },
  description: {
    fontSize: '1.1rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.8',
  },
  infoItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  iconBox: {
    width: '60px',
    height: '60px',
    borderRadius: '2px',
    backgroundColor: 'rgba(200, 165, 107, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoLabel: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '0.3rem',
  },
  infoValue: {
    fontSize: '1.1rem',
    fontWeight: '500',
  },
  formCol: {
    padding: '3.5rem',
    border: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: 'var(--color-surface-raised)',
    borderRadius: '15px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    marginTop: '2rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  input: {
    padding: '10px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'var(--color-text)',
    fontSize: '1rem',
    fontFamily: 'inherit',
    transition: 'border-color 0.3s ease',
  },
  textarea: {
    padding: '10px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'var(--color-text)',
    fontSize: '1rem',
    fontFamily: 'inherit',
    minHeight: '100px',
    resize: 'vertical',
  },
  submitBtn: {
    marginTop: '1rem',
    width: '100%',
    padding: '1.2rem',
  },
  successMsg: {
    marginTop: '1rem',
    color: '#10b981',
    fontSize: '0.95rem',
    fontWeight: '500',
    textAlign: 'center',
    animation: 'fadeIn 0.3s ease-in-out',
  }
};

export default Contact;
