import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import RichTextEditor from './RichTextEditor';

const ManageFooter = () => {
  const { footerContent, setFooterContent, legalContent, setLegalContent, notify } = useHotel();
  const [activeTab, setActiveTab] = useState('Identity');
  const [tempFooter, setTempFooter] = useState({ ...footerContent });
  const [tempLegal, setTempLegal] = useState({ ...legalContent });

  const handleSave = () => {
    setFooterContent(tempFooter);
    setLegalContent(tempLegal);
    notify('Footer & Legal Configuration Saved Successfully!', 'success');
  };

  const tabs = [
    { id: 'Identity', label: 'Identity' },
    { id: 'Navigation', label: 'Navigation' },
    { id: 'Contact', label: 'Contact' },
    { id: 'Socials', label: 'Socials' },
    { id: 'Legal', label: 'Legal' }
  ];

  return (
    <div className="admin-root" style={S.container}>
      {/* HEADER */}
      <div style={S.header}>
        <div>
          <h2 style={S.title}>Footer Management</h2>
          <p style={S.subtitle}>Control your brand identity and contact information across the site</p>
        </div>
        <button onClick={handleSave} style={S.saveBtn}>
          SAVE FOOTER CONFIGURATION
        </button>
      </div>

      {/* TAB BAR */}
      <div style={S.tabBar}>
        {tabs.map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              ...S.tab, 
              borderBottom: activeTab === tab.id ? '2px solid #bc9c22' : 'none',
              color: activeTab === tab.id ? '#bc9c22' : '#7a6535',
              fontWeight: activeTab === tab.id ? '700' : '500'
            }}
          >
            <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* CONTENT AREA */}
      <div className="admin-card" style={S.card}>
        {activeTab === 'Identity' && (
          <div style={S.tabContent}>
            <h3 style={S.cardSub}>Brand Story & Identity</h3>
            <FormGroup 
              label="Footer Brand Name" 
              value={tempFooter.brandName} 
              onChange={v => setTempFooter({...tempFooter, brandName: v})} 
            />
            <FormGroup 
              label="Footer Brand Description" 
              type="textarea"
              value={tempFooter.brandDesc} 
              onChange={v => setTempFooter({...tempFooter, brandDesc: v})} 
            />
          </div>
        )}

        {activeTab === 'Navigation' && (
          <div style={S.tabContent}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ ...S.cardSub, marginBottom: 0 }}>Quick Links Menu</h3>
              <button 
                onClick={() => setTempFooter({...tempFooter, quickLinks: [...tempFooter.quickLinks, { title: '', url: '' }]})}
                style={{ ...S.saveBtn, backgroundColor: '#584910' }}
              >
                ADD NEW LINK
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {tempFooter.quickLinks?.map((link, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', backgroundColor: '#fcfaf2', padding: '1rem', borderRadius: '4px', border: '1px solid rgba(188,156,34,0.1)' }}>
                  <FormGroup 
                    label={`Link ${idx + 1} Title`} 
                    value={link.title} 
                    onChange={v => { const n = [...tempFooter.quickLinks]; n[idx].title = v; setTempFooter({...tempFooter, quickLinks: n}); }} 
                  />
                  <FormGroup 
                    label="Destination URL" 
                    value={link.url} 
                    onChange={v => { const n = [...tempFooter.quickLinks]; n[idx].url = v; setTempFooter({...tempFooter, quickLinks: n}); }} 
                  />
                  <button 
                    onClick={() => { const n = tempFooter.quickLinks.filter((_, i) => i !== idx); setTempFooter({...tempFooter, quickLinks: n}); }}
                    style={{ ...S.saveBtn, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', padding: '0 15px', marginBottom: '1.8rem' }}
                  >
                    REMOVE
                  </button>
                </div>
              ))}
              {(!tempFooter.quickLinks || tempFooter.quickLinks.length === 0) && (
                <p style={{ color: '#7a6535', fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>No quick links defined. Click "ADD NEW LINK" to create your menu.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'Contact' && (
          <div style={S.tabContent}>
            <h3 style={S.cardSub}>Contact Information</h3>
            <FormGroup 
              label="Property Address" 
              value={tempFooter?.contact?.address || ''} 
              onChange={v => setTempFooter({...tempFooter, contact: { ...(tempFooter?.contact || {}), address: v }})} 
            />
            <div style={{ display: 'flex', gap: '2rem' }}>
              <FormGroup 
                label="Phone Number" 
                value={tempFooter?.contact?.phone || ''} 
                onChange={v => setTempFooter({...tempFooter, contact: { ...(tempFooter?.contact || {}), phone: v }})} 
              />
              <FormGroup 
                label="Public Email" 
                value={tempFooter?.contact?.email || ''} 
                onChange={v => setTempFooter({...tempFooter, contact: { ...(tempFooter?.contact || {}), email: v }})} 
              />
            </div>
          </div>
        )}

        {activeTab === 'Socials' && (
          <div style={S.tabContent}>
            <h3 style={S.cardSub}>Social Media Profiles</h3>
            <FormGroup 
              label="Facebook URL" 
              value={tempFooter?.socials?.facebook || ''} 
              onChange={v => setTempFooter({...tempFooter, socials: { ...(tempFooter?.socials || {}), facebook: v }})} 
            />
            <FormGroup 
              label="Instagram URL" 
              value={tempFooter?.socials?.instagram || ''} 
              onChange={v => setTempFooter({...tempFooter, socials: { ...(tempFooter?.socials || {}), instagram: v }})} 
            />
            <FormGroup 
              label="X (Twitter) URL" 
              value={tempFooter?.socials?.twitter || ''} 
              onChange={v => setTempFooter({...tempFooter, socials: { ...(tempFooter?.socials || {}), twitter: v }})} 
            />
          </div>
        )}

        {activeTab === 'Legal' && (
          <div style={S.tabContent}>
            <h3 style={S.cardSub}>Newsletter & Legal Info</h3>
            <FormGroup 
              label="Newsletter Section Title" 
              value={tempFooter.newsletterTitle} 
              onChange={v => setTempFooter({...tempFooter, newsletterTitle: v})} 
            />
            <FormGroup 
              label="Newsletter Description" 
              value={tempFooter.newsletterDesc} 
              onChange={v => setTempFooter({...tempFooter, newsletterDesc: v})} 
            />
            <FormGroup 
              label="Copyright Text" 
              value={tempFooter.copyright} 
              onChange={v => setTempFooter({...tempFooter, copyright: v})} 
            />

            <div style={{ ...S.divider, margin: '2rem 0' }}></div>
            
            <h3 style={S.cardSub}>Legal Document Content</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <FormGroup 
                  label="Privacy Policy Title" 
                  value={tempLegal?.privacy?.title || ''} 
                  onChange={v => setTempLegal({...tempLegal, privacy: { ...(tempLegal?.privacy || {}), title: v }})} 
                />
                <div style={S.formGroup}>
                  <label style={S.label}>Privacy Policy Body</label>
                  <RichTextEditor
                    value={tempLegal?.privacy?.content || ''}
                    onChange={content => setTempLegal({
                      ...tempLegal,
                      privacy: { ...(tempLegal?.privacy || {}), content }
                    })}
                    height={350}
                    placeholder="Write and format your privacy policy..."
                  />
                </div>
              </div>
              
              <div>
                <FormGroup 
                  label="Terms of Service Title" 
                  value={tempLegal?.terms?.title || ''} 
                  onChange={v => setTempLegal({...tempLegal, terms: { ...(tempLegal?.terms || {}), title: v }})} 
                />
                <div style={S.formGroup}>
                  <label style={S.label}>Terms of Service Body</label>
                  <RichTextEditor
                    value={tempLegal?.terms?.content || ''}
                    onChange={content => setTempLegal({
                      ...tempLegal,
                      terms: { ...(tempLegal?.terms || {}), content }
                    })}
                    height={350}
                    placeholder="Write and format your terms of service..."
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const FormGroup = ({ label, value, onChange, type = 'input' }) => (
  <div style={S.formGroup}>
    <label style={S.label}>{label}</label>
    {type === 'textarea' ? (
      <textarea className="admin-input" style={S.textarea} value={value} onChange={e => onChange(e.target.value)} />
    ) : (
      <input className="admin-input" style={S.input} value={value} onChange={e => onChange(e.target.value)} />
    )}
  </div>
);

const S = {
  container: { padding: '1rem 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.1)', paddingBottom: '1.5rem' },
  title: { fontSize: '1.4rem', color: '#584910', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', margin: 0 },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  saveBtn: { backgroundColor: '#bc9c22', color: '#fff', border: 'none', padding: '0 2rem', height: '34px', fontWeight: 700, cursor: 'pointer', borderRadius: '4px', fontSize: '0.8rem', letterSpacing: '1px' },
  tabBar: { display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.1)', overflowX: 'auto' },
  tab: { padding: '1rem 0.5rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', whiteSpace: 'nowrap', transition: 'all 0.3s' },
  card: { padding: '2.5rem' },
  tabContent: { animation: 'fadeIn 0.3s ease' },
  cardSub: { fontSize: '1rem', color: '#bc9c22', textTransform: 'uppercase', marginBottom: '2rem', fontWeight: '800', letterSpacing: '1px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.8rem', flex: 1 },
  label: { fontSize: '0.7rem', color: '#7a6535', fontWeight: '800', textTransform: 'uppercase' },
  input: { padding: '10px 12px', border: '1px solid rgba(188,156,34,0.15)', borderRadius: '4px', outline: 'none', color: '#584910', fontSize: '0.9rem', width: '100%' },
  textarea: { padding: '10px 12px', border: '1px solid rgba(188,156,34,0.15)', borderRadius: '4px', outline: 'none', color: '#584910', minHeight: '100px', resize: 'vertical', fontSize: '0.9rem', width: '100%', fontFamily: 'inherit' }
};

export default ManageFooter;
