import React, { useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const Feedback = () => {
  const { addMessage, notify, emailSettings, addReplyToMessage } = useHotel();
  const [formData, setFormData] = useState({ name: '', email: '', department: 'general', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.message.trim()) {
      notify('Please enter your feedback before submitting.', 'error');
      return;
    }
    
    setIsSubmitting(true);

    try {
      await addMessage({
        name: formData.name.trim() || 'Anonymous Guest',
        email: formData.email.trim() || 'No Email Provided',
        phone: 'N/A', 
        subject: `Feedback: ${formData.department.charAt(0).toUpperCase() + formData.department.slice(1)}`,
        message: formData.message,
      });
      
      setIsSent(true);
      setFormData({ name: '', email: '', department: 'general', message: '' });
      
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
      <section className="container" style={styles.header}>
        <p style={styles.subtitle}>We Value Your Voice</p>
        <h1 style={styles.title}>Your Feedback & Suggestions</h1>
      </section>

      <section className="container" style={styles.formSection}>
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>Your Feedback Matters To Us</h2>
          
          <form style={styles.form} onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Your Name (Optional)</label>
              <input 
                type="text" 
                placeholder="Your name" 
                style={styles.input} 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address (Optional)</label>
              <input 
                type="email" 
                placeholder="you@example.com" 
                style={styles.input} 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Department</label>
              <select 
                style={styles.input}
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
              >
                <option value="general">General Experience</option>
                <option value="rooms">Room Quality & Housekeeping</option>
                <option value="dining">Restaurant & Dining</option>
                <option value="staff">Staff & Service</option>
                <option value="other">Other Suggestions</option>
              </select>
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Your Feedback <span style={{color: '#ef4444'}}>*</span></label>
              <textarea 
                placeholder="Share your thoughts..." 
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
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
            
            {isSent && (
              <div style={styles.successMsg}>
                Feedback sent successfully!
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
    paddingTop: '120px',
    paddingBottom: '5rem',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '4rem',
  },
  subtitle: {
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.2em',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  title: {
    fontSize: 'clamp(2rem, 8vw, 3.5rem)',
    fontFamily: 'var(--font-heading)',
  },
  formSection: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '0',
    alignItems: 'start',
    marginTop: '4rem',
    minWidth: 0,
  },
  formContainer: {
    width: '100%',
    maxWidth: '800px',
    minWidth: 0,
    margin: '0 auto',
    padding: 'clamp(1.5rem, 6vw, 4rem) clamp(1rem, 5vw, 3.5rem)',
    border: '1px solid rgba(200, 165, 107, 0.2)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    backgroundColor: 'var(--color-surface)',
    borderRadius: '20px',
    boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
  },
  iconBox: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'rgba(200, 165, 107, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.5rem',
  },
  formTitle: {
    fontSize: 'clamp(1.5rem, 6vw, 2.2rem)',
    fontFamily: 'var(--font-heading)',
    marginBottom: '1rem',
  },
  formDesc: {
    fontSize: '1.1rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.8',
    marginBottom: '3rem',
    maxWidth: '600px'
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    textAlign: 'left'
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
    backgroundColor: 'rgba(255,255,255,0.01)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'var(--color-text)',
    fontSize: '1rem',
    fontFamily: 'inherit',
    transition: 'border-color 0.3s ease',
  },
  textarea: {
    padding: '10px',
    backgroundColor: 'rgba(255,255,255,0.01)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'var(--color-text)',
    fontSize: '1rem',
    fontFamily: 'inherit',
    minHeight: '150px',
    resize: 'vertical',
  },
  submitBtn: {
    marginTop: '1.5rem',
    width: '100%',
    padding: '1.2rem',
  },
  successMsg: {
    marginTop: '1.2rem',
    color: '#10b981',
    fontSize: '0.95rem',
    fontWeight: '500',
    textAlign: 'center',
    animation: 'fadeIn 0.3s ease-in-out',
  }
};

export default Feedback;
