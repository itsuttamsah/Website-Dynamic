import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Save, Send } from 'lucide-react';

const EmailSetup = () => {
  const { emailSettings, updateEmailSettings, notify } = useHotel();
  const [formData, setFormData] = useState(emailSettings);
  const [testEmail, setTestEmail] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  const handleSave = async () => {
    await updateEmailSettings(formData);
    notify('Configurations saved and synced with backend!');
  };

  const handleTestEmail = async () => {
    if (!testEmail) {
      notify('Please enter an email address to send the test to.', 'error');
      return;
    }
    setIsTesting(true);
    
    try {
      // Test via Backend
      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmail,
          subject: 'SMTP Configuration Test',
          body: '<h3>Hello!</h3><p>This is a test email from your website email configuration.</p>',
          type: 'Test',
          fromName: formData.fromName
        })
      });
      
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'SMTP Test Failed');

      notify(`Test email sent successfully to ${testEmail}!`, 'success');
      setTestEmail('');
    } catch (error) {
      notify(`Test failed: ${error.message}`, 'error');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div style={styles.container}>
        <div style={styles.grid}>
          <div style={styles.card}>
            <div style={styles.infoBanner}>
              <p style={styles.infoTitle}><strong>System Workflow:</strong> When a visitor submits the contact or feedback form:</p>
              <ol style={styles.infoList}>
                <li>The hotel receives an <strong>instant notification</strong> with the full details.</li>
                <li>The visitor receives a <strong>professional auto-reply</strong> thanking them for their inquiry.</li>
              </ol>
              <div style={styles.infoHighlight}>
                <strong>Email provider setup:</strong> Enter the SMTP host, port, security mode, username, and password supplied by your email provider.
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <h2 style={S.tabTitle}>SMTP Configuration</h2>
            <div style={styles.formGroup}>
              <label style={styles.label}>SMTP Host</label>
              <input
                type="text"
                value={formData.smtp_host}
                onChange={(e) => setFormData({ ...formData, smtp_host: e.target.value })}
                style={styles.input}
                placeholder="smtp.example.com"
              />
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>SMTP Port & Security</label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  value={formData.smtp_port}
                  onChange={(e) => setFormData({ ...formData, smtp_port: e.target.value })}
                  style={{ ...styles.input, width: '100px' }}
                  placeholder="587"
                />
                <select
                  value={formData.smtp_security}
                  onChange={(e) => setFormData({ ...formData, smtp_security: e.target.value })}
                  style={{ ...styles.input, flex: 1 }}
                >
                  <option value="tls">TLS (587)</option>
                  <option value="ssl">SSL (465)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div style={{...styles.card, marginTop: '2rem'}}>
          <div style={styles.grid}>
            <div style={styles.formSection}>
              <div style={styles.formGroup}>
                <label style={styles.label}>SMTP Username</label>
                <input
                  type="email"
                  value={formData.smtp_user}
                  onChange={(e) => setFormData({ ...formData, smtp_user: e.target.value })}
                  style={styles.input}
                  placeholder="hotel@gmail.com"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>SMTP Password</label>
                <input
                  type="password"
                  value={formData.smtp_pass}
                  onChange={(e) => setFormData({ ...formData, smtp_pass: e.target.value })}
                  style={styles.input}
                  placeholder="••••••••••••••••"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Sender Display Name</label>
                <input
                  type="text"
                  value={formData.fromName}
                  onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                  style={styles.input}
                  placeholder="Hotel or sender name"
                />
              </div>
            </div>

            <div style={styles.formSection}>
              <div style={styles.formGroup}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                  <label style={{ ...styles.label, margin: 0 }}>Auto-Reply Message</label>
                  <label style={styles.toggleSwitch}>
                    <input 
                      type="checkbox" 
                      checked={formData.autoReplyEnabled}
                      onChange={(e) => setFormData({ ...formData, autoReplyEnabled: e.target.checked })}
                      style={{ display: 'none' }}
                    />
                    <div style={{ ...styles.toggleSlider, backgroundColor: formData.autoReplyEnabled ? '#bc9c22' : 'rgba(88,73,16,0.15)' }}>
                      <div style={{ ...styles.toggleKnob, transform: formData.autoReplyEnabled ? 'translateX(20px)' : 'translateX(0)' }}></div>
                    </div>
                  </label>
                </div>
                {formData.autoReplyEnabled && (
                  <>
                    <textarea
                      value={formData.autoReplyMessage}
                      onChange={(e) => setFormData({ ...formData, autoReplyMessage: e.target.value })}
                      style={{ ...styles.input, minHeight: '120px', resize: 'vertical' }}
                      placeholder="Type your thank you message here..."
                    ></textarea>
                    <div style={styles.placeholderGuide}>
                      <strong>Placeholders:</strong> [GuestName], [HotelName], [Subject]
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={styles.footerActions}>
          <button onClick={handleSave} style={styles.btnSave}>
            Save SMTP
          </button>
          
          <div style={styles.testSection}>
            <input 
              type="email" 
              placeholder="Enter email to test..." 
              value={testEmail}
              onChange={e => setTestEmail(e.target.value)}
              style={styles.testInput}
            />
            <button onClick={handleTestEmail} disabled={isTesting} style={styles.btnTest}>
              {isTesting ? 'Sending...' : 'Send Test Email'}
            </button>
            <span style={styles.testHelpText}>Test sends an email to your SMTP address to verify it works.</span>
          </div>
        </div>
      </div>
  );
};

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' },
  card: {
    padding: '2rem',
    borderRadius: '12px',
    border: '1px solid rgba(188, 156, 34, 0.15)',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  grid: { display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' },
  infoBanner: {
    padding: '0',
    borderRadius: '0',
    marginBottom: '0',
  },
  infoTitle: { margin: '0 0 1rem 0', color: '#584910', fontSize: '1rem', fontWeight: '700' },
  infoList: { margin: '0 0 1.5rem 0', paddingLeft: '1.2rem', color: '#7a6535', fontSize: '0.9rem', lineHeight: '1.8' },
  infoHighlight: {
    backgroundColor: 'rgba(188, 156, 34, 0.08)',
    padding: '1rem',
    borderRadius: '8px',
    color: '#584910',
    fontSize: '0.85rem',
    borderLeft: '4px solid #bc9c22',
  },
  link: { color: '#bc9c22', textDecoration: 'underline', fontWeight: '600' },
  formSection: { display: 'flex', flexDirection: 'column', gap: '1.8rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  label: { 
    fontSize: '0.75rem', 
    color: '#7a6535', 
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  input: {
    width: '100%', 
    padding: '12px',
    backgroundColor: '#FFFFFF',
    border: '1px solid rgba(188, 156, 34, 0.25)',
    color: '#2c1f05', 
    borderRadius: '6px', 
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  footerActions: {
    marginTop: '3.5rem',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '2rem',
    flexWrap: 'wrap'
  },
  btnSave: {
    backgroundColor: '#bc9c22', 
    border: 'none',
    color: '#FFFFFF', 
    padding: '0 2rem', 
    borderRadius: '0px',
    cursor: 'pointer', 
    fontWeight: '600', 
    fontSize: '0.9rem',
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: '0.5rem',
    height: '34px',
    whiteSpace: 'nowrap',
    transition: 'background-color 0.2s',
  },
  testSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
    flex: 1
  },
  testInput: {
    padding: '0 0.5rem',
    border: 'none',
    borderBottom: '1.5px solid rgba(188, 156, 34, 0.3)',
    borderRadius: '0',
    fontSize: '0.9rem',
    outline: 'none',
    minWidth: '220px',
    backgroundColor: 'transparent',
    color: '#2c1f05',
    height: '34px',
  },
  btnTest: {
    backgroundColor: 'transparent',
    border: '1px solid #bc9c22',
    color: '#bc9c22',
    padding: '0 2rem',
    borderRadius: '0px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    height: '34px',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
  },
  testHelpText: {
    fontSize: '0.8rem',
    color: '#7a6535',
    marginLeft: 'auto'
  },
  toggleSwitch: {
    position: 'relative',
    display: 'inline-block',
    width: '44px',
    height: '24px',
    cursor: 'pointer',
  },
  toggleSlider: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: '24px',
    transition: '0.3s',
  },
  toggleKnob: {
    position: 'absolute',
    height: '18px',
    width: '18px',
    left: '3px',
    bottom: '3px',
    backgroundColor: 'white',
    borderRadius: '50%',
    transition: '0.3s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
  },
  placeholderGuide: {
    marginTop: '0.6rem',
    fontSize: '0.75rem',
    color: '#7a6535',
    backgroundColor: 'rgba(188,156,34,0.03)',
    padding: '0.5rem 0.8rem',
    borderRadius: '0',
    border: 'none',
    borderLeft: '2px solid rgba(188,156,34,0.3)',
  }
};

const S = {
  tabTitle: { fontSize: '1rem', color: '#584910', marginBottom: '1rem', fontWeight: 700 },
  serviceToggle: { display: 'flex', gap: '1rem', marginBottom: '2rem' },
  serviceBtn: { flex: 1, padding: '10px', border: '1px solid #bc9c22', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s' }
};

export default EmailSetup;
