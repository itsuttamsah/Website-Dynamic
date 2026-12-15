import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Save, Mail, CheckCircle, XCircle, LogIn, LogOut, MessageSquare, Star, Eye, X } from 'lucide-react';

const TEMPLATE_CARDS = [
  {
    key: 'confirmed',
    label: 'Booking Confirmed',
    icon: CheckCircle,
    color: '#10B981',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.3)',
    desc: 'Sent automatically when admin confirms a booking.',
    placeholders: ['[GuestName]', '[BookingID]', '[ItemName]', '[CheckIn]', '[CheckOut]', '[TotalAmount]', '[HotelName]']
  },
  {
    key: 'checked-in',
    label: 'Check-In Notification',
    icon: LogIn,
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.08)',
    border: 'rgba(59,130,246,0.3)',
    desc: 'Sent when admin marks guest as Checked-In.',
    placeholders: ['[GuestName]', '[BookingID]', '[ItemName]', '[CheckOut]', '[HotelName]']
  },
  {
    key: 'checked-out',
    label: 'Check-Out & Thank You',
    icon: LogOut,
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.08)',
    border: 'rgba(139,92,246,0.3)',
    desc: 'Sent when admin marks guest as Checked-Out.',
    placeholders: ['[GuestName]', '[BookingID]', '[CheckOut]', '[HotelName]']
  },
  {
    key: 'cancelled',
    label: 'Booking Cancelled',
    icon: XCircle,
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.3)',
    desc: 'Sent when admin cancels a booking.',
    placeholders: ['[GuestName]', '[BookingID]', '[ItemName]', '[HotelName]']
  },
  {
    key: 'messageReply',
    label: 'Contact Message Reply',
    icon: MessageSquare,
    color: '#D4AF37',
    bg: 'rgba(212,175,55,0.08)',
    border: 'rgba(212,175,55,0.3)',
    desc: 'Template used when replying to Contact Us messages.',
    placeholders: ['[GuestName]', '[Subject]', '[ReplyBody]', '[HotelName]']
  },
  {
    key: 'feedbackReply',
    label: 'Feedback Reply',
    icon: Star,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.3)',
    desc: 'Template used when replying to guest feedback.',
    placeholders: ['[GuestName]', '[ReplyBody]', '[HotelName]']
  }
];

const ManageReplyTemplates = () => {
  const { bookingEmailTemplates, setBookingEmailTemplates, notify, companyDetails } = useHotel();
  const [templates, setTemplates] = useState({ ...bookingEmailTemplates });
  const [preview, setPreview] = useState(null);

  const handleChange = (key, field, value) => {
    setTemplates(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }));
  };

  const handleSave = () => {
    setBookingEmailTemplates(templates);
    notify('Reply templates saved successfully!', 'success');
  };

  const renderPreview = (card) => {
    const tpl = templates[card.key] || {};
    const hotelName = companyDetails?.displayName || '[HotelName]';
    const body = (tpl.body || '')
      .replace(/\[GuestName\]/g, '[GuestName]')
      .replace(/\[BookingID\]/g, '[BookingID]')
      .replace(/\[ItemName\]/g, '[ItemName]')
      .replace(/\[CheckIn\]/g, '[CheckIn]')
      .replace(/\[CheckOut\]/g, '[CheckOut]')
      .replace(/\[TotalAmount\]/g, '[TotalAmount]')
      .replace(/\[HotelName\]/g, hotelName)
      .replace(/\[Subject\]/g, '[Subject]')
      .replace(/\[ReplyBody\]/g, '[ReplyBody]');
    const subject = (tpl.subject || '')
      .replace(/\[HotelName\]/g, hotelName)
      .replace(/\[GuestName\]/g, '[GuestName]')
      .replace(/\[Subject\]/g, '[Subject]');
    setPreview({ card, subject, body });
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.title}>Reply Templates</h1>
          <p style={S.subtitle}>Manage automated email templates for booking status changes and guest replies</p>
        </div>
        <button onClick={handleSave} style={S.saveBtn}>
          <Save size={16} style={{ marginRight: '0.5rem' }} />
          SAVE ALL TEMPLATES
        </button>
      </div>

      {/* Info Banner */}
      <div style={S.infoBanner}>
        <Mail size={16} style={{ color: '#bc9c22', flexShrink: 0 }} />
        <span>
          Use placeholders like <code style={S.code}>[GuestName]</code>, <code style={S.code}>[HotelName]</code>, <code style={S.code}>[BookingID]</code> etc. — they are automatically replaced with real data when sent.
          Emails are only sent if <strong>SMTP is configured</strong> in Email Setup.
        </span>
      </div>

      {/* Template Cards Grid */}
      <div style={S.grid}>
        {TEMPLATE_CARDS.map(card => {
          const Icon = card.icon;
          const tpl = templates[card.key] || { subject: '', body: '' };
          return (
            <div key={card.key} className="glass" style={{ ...S.card, borderTop: `3px solid ${card.color}` }}>
              {/* Card Header */}
              <div style={{ ...S.cardHead, backgroundColor: card.bg, borderBottom: `1px solid ${card.border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ ...S.iconBox, backgroundColor: card.color }}>
                    <Icon size={16} color="#fff" />
                  </div>
                  <div>
                    <div style={{ ...S.cardTitle, color: card.color }}>{card.label}</div>
                    <div style={S.cardDesc}>{card.desc}</div>
                  </div>
                </div>
                <button onClick={() => renderPreview(card)} style={{ ...S.previewBtn, color: card.color, borderColor: card.border }}>
                  <Eye size={14} /> Preview
                </button>
              </div>

              {/* Card Body */}
              <div style={S.cardBody}>
                {/* Placeholders */}
                <div style={S.placeholders}>
                  {card.placeholders.map(p => (
                    <span key={p} style={S.pill}>{p}</span>
                  ))}
                </div>

                {/* Subject */}
                <div style={S.fieldGroup}>
                  <label style={S.label}>Email Subject</label>
                  <input
                    style={S.input}
                    className="admin-input"
                    value={tpl.subject}
                    onChange={e => handleChange(card.key, 'subject', e.target.value)}
                    placeholder="Email subject line..."
                  />
                </div>

                {/* Body */}
                <div style={S.fieldGroup}>
                  <label style={S.label}>Email Body</label>
                  <textarea
                    style={S.textarea}
                    className="admin-input"
                    value={tpl.body}
                    rows={8}
                    onChange={e => handleChange(card.key, 'body', e.target.value)}
                    placeholder="Email body content..."
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Save */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <button onClick={handleSave} style={S.saveBtn}>
          <Save size={16} style={{ marginRight: '0.5rem' }} />
          SAVE ALL TEMPLATES
        </button>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div style={S.overlay} onClick={() => setPreview(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: '#584910' }}>Email Preview</h3>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: '#7a6535' }}>{preview.card.label}</p>
              </div>
              <button style={S.closeBtn} onClick={() => setPreview(null)}><X size={18} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={S.previewField}>
                <span style={S.previewLabel}>To:</span>
                <span style={{ color: '#2c1f05' }}>john.doe@example.com</span>
              </div>
              <div style={S.previewField}>
                <span style={S.previewLabel}>Subject:</span>
                <span style={{ color: '#2c1f05', fontWeight: 600 }}>{preview.subject}</span>
              </div>
              <div style={S.divider} />
              <div style={{ whiteSpace: 'pre-wrap', color: '#2c1f05', lineHeight: 1.8, fontSize: '0.9rem' }}>
                {preview.body}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const S = {
  page: { padding: '1rem 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' },
  title: { fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  saveBtn: { display: 'flex', alignItems: 'center', backgroundColor: '#bc9c22', color: '#fff', border: 'none', padding: '0 2rem', height: '42px', fontWeight: 700, cursor: 'pointer', borderRadius: '4px', fontSize: '0.8rem', letterSpacing: '1px', flexShrink: 0 },
  infoBanner: { display: 'flex', gap: '0.75rem', alignItems: 'flex-start', backgroundColor: 'rgba(188,156,34,0.08)', border: '1px solid rgba(188,156,34,0.25)', borderRadius: '8px', padding: '1rem 1.25rem', marginBottom: '2rem', fontSize: '0.85rem', color: '#584910', lineHeight: 1.6 },
  code: { backgroundColor: 'rgba(88,73,16,0.1)', padding: '0.1rem 0.4rem', borderRadius: '3px', fontFamily: 'monospace', fontSize: '0.82rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(500px, 1fr))', gap: '1.5rem' },
  card: { borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.15)' },
  cardHead: { padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' },
  iconBox: { width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { fontWeight: '800', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  cardDesc: { fontSize: '0.75rem', color: '#7a6535', marginTop: '0.2rem' },
  previewBtn: { display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.9rem', background: 'transparent', border: '1px solid', borderRadius: '4px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, flexShrink: 0 },
  cardBody: { padding: '1.5rem' },
  placeholders: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.2rem' },
  pill: { fontSize: '0.72rem', backgroundColor: 'rgba(88,73,16,0.07)', color: '#584910', padding: '0.2rem 0.6rem', borderRadius: '20px', fontFamily: 'monospace', border: '1px solid rgba(88,73,16,0.12)' },
  fieldGroup: { marginBottom: '1.2rem' },
  label: { display: 'block', fontSize: '0.7rem', color: '#7a6535', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid rgba(188,156,34,0.2)', borderRadius: '4px', fontSize: '0.9rem', color: '#2c1f05', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 12px', border: '1px solid rgba(188,156,34,0.2)', borderRadius: '4px', fontSize: '0.85rem', color: '#2c1f05', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.7, outline: 'none', boxSizing: 'border-box' },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' },
  modal: { backgroundColor: '#fffdf5', borderRadius: '16px', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', border: '1px solid rgba(188,156,34,0.25)' },
  modalHead: { padding: '1.5rem', borderBottom: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  closeBtn: { background: 'rgba(88,73,16,0.08)', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '0.45rem', display: 'flex', color: '#584910' },
  previewField: { display: 'flex', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.88rem', alignItems: 'flex-start' },
  previewLabel: { fontWeight: 700, color: '#7a6535', minWidth: '60px', fontSize: '0.78rem', textTransform: 'uppercase' },
  divider: { borderTop: '1px solid rgba(88,73,16,0.1)', margin: '1rem 0' }
};

export default ManageReplyTemplates;
