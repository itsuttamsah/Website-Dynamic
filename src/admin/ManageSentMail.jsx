import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Mail, Search, Calendar, User, ArrowRight, Eye, Trash2 } from 'lucide-react';

const ManageSentMail = () => {
  const { sentEmails, companyDetails } = useHotel();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = sentEmails.filter(m => 
    m.to.toLowerCase().includes(search.toLowerCase()) || 
    m.subject.toLowerCase().includes(search.toLowerCase())
  );

  const fmt = (d) => new Date(d).toLocaleDateString('en-US', { 
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
  });
  const brandName = companyDetails?.displayName || companyDetails?.name;

  return (
    <div style={S.container}>
      <h1 style={S.title}>Sent Mail Logs</h1>
      <p style={S.subtitle}>Verification log for all outgoing communications sent via the simulated SMTP system.</p>

      <div style={S.searchRow}>
        <div style={S.searchWrapper}>
          <Search size={18} style={S.searchIcon} />
          <input 
            style={S.searchInput} 
            placeholder="Search by recipient or subject..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={S.grid}>
        <div style={S.listColumn}>
          {filtered.length === 0 ? (
            <div style={S.emptyState}>No sent emails found.</div>
          ) : (
            filtered.map(mail => (
              <div 
                key={mail.id} 
                style={{...S.mailCard, borderLeft: selected?.id === mail.id ? '4px solid #bc9c22' : '4px solid transparent', backgroundColor: selected?.id === mail.id ? 'rgba(188,156,34,0.05)' : '#FFF'}}
                onClick={() => setSelected(mail)}
              >
                <div style={S.cardHeader}>
                  <span style={S.mailType}>{mail.type}</span>
                  <span style={S.mailDate}>{fmt(mail.sentAt)}</span>
                </div>
                <div style={S.recipient}><Mail size={14} /> {mail.to}</div>
                <div style={S.subject}>{mail.subject}</div>
              </div>
            ))
          )}
        </div>

        <div style={S.detailColumn}>
          {selected ? (
            <div style={S.detailCard}>
              <div style={S.detailHeader}>
                <h2 style={S.detailSubject}>{selected.subject}</h2>
                <div style={S.detailMeta}>
                  <div style={S.metaItem}><User size={16} /> <span>To: <strong>{selected.to}</strong></span></div>
                  <div style={S.metaItem}><Calendar size={16} /> <span>Sent: {fmt(selected.sentAt)}</span></div>
                </div>
              </div>

              <div style={S.emailPreview}>
                <div style={S.browserHeader}>
                  <div style={S.dots}><span style={{...S.dot, background: '#ff5f56'}}></span><span style={{...S.dot, background: '#ffbd2e'}}></span><span style={{...S.dot, background: '#27c93f'}}></span></div>
                  <div style={S.browserUrl}>Guest Inbox Preview</div>
                </div>
                <div style={S.emailBody}>
                  <div style={S.emailTop}>
                    {brandName && <div style={S.hotelLogo}>{brandName}</div>}
                  </div>
                  <div style={S.emailContent}>
                    {selected.body}
                  </div>
                  <div style={S.emailFooter}>
                    {brandName && `© ${new Date().getFullYear()} ${brandName}.`}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={S.placeholder}>
              <Mail size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
              <p>Select an email from the list to preview the content received by the guest.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const S = {
  container: { maxWidth: '1200px', margin: '0 auto', paddingBottom: '5rem' },
  title: { fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#584910', marginBottom: '0.5rem' },
  subtitle: { color: '#7a6535', marginBottom: '2.5rem', fontSize: '0.95rem' },
  searchRow: { marginBottom: '2rem' },
  searchWrapper: { position: 'relative', display: 'flex', alignItems: 'center', backgroundColor: '#FFF', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.2)', padding: '0 1rem' },
  searchIcon: { color: '#bc9c22' },
  searchInput: { width: '100%', padding: '12px', border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '0.9rem' },
  grid: { display: 'grid', gridTemplateColumns: '400px 1fr', gap: '2rem', alignItems: 'start' },
  listColumn: { display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '10px' },
  mailCard: { padding: '1.2rem', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' },
  mailType: { fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: '#bc9c22', backgroundColor: 'rgba(188,156,34,0.1)', padding: '2px 8px', borderRadius: '4px' },
  mailDate: { fontSize: '0.75rem', color: '#A0A0A0' },
  recipient: { fontSize: '0.85rem', fontWeight: '600', color: '#584910', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.4rem' },
  subject: { fontSize: '0.9rem', color: '#7a6535', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  detailColumn: { position: 'sticky', top: '2rem' },
  detailCard: { backgroundColor: '#FFF', borderRadius: '12px', padding: '2rem', border: '1px solid rgba(188,156,34,0.1)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' },
  detailHeader: { borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1.5rem', marginBottom: '2rem' },
  detailSubject: { fontSize: '1.5rem', color: '#584910', marginBottom: '1rem' },
  detailMeta: { display: 'flex', gap: '2rem' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#7a6535' },
  emailPreview: { backgroundColor: '#f8f9fa', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e1e4e8' },
  browserHeader: { backgroundColor: '#e1e4e8', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '1.5rem' },
  dots: { display: 'flex', gap: '6px' },
  dot: { width: '10px', height: '10px', borderRadius: '50%' },
  browserUrl: { backgroundColor: '#FFF', flex: 1, borderRadius: '4px', fontSize: '0.7rem', padding: '2px 10px', color: '#A0A0A0' },
  emailBody: { padding: '2rem', backgroundColor: '#FFF', minHeight: '300px', display: 'flex', flexDirection: 'column' },
  hotelLogo: { textAlign: 'center', fontSize: '1.2rem', fontWeight: '800', borderBottom: '1px solid #f0f0f0', paddingBottom: '1.5rem', marginBottom: '1.5rem' },
  emailContent: { fontSize: '0.95rem', lineHeight: 1.6, color: '#333', whiteSpace: 'pre-wrap', flex: 1 },
  emailFooter: { marginTop: '2rem', borderTop: '1px solid #f0f0f0', paddingTop: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: '#A0A0A0' },
  placeholder: { height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#A0A0A0', padding: '2rem' },
  emptyState: { textAlign: 'center', padding: '3rem', color: '#A0A0A0' }
};

export default ManageSentMail;
