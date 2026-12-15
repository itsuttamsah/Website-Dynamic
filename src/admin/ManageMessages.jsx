import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Mail, Phone, Eye, Trash2, Check, X, Search, MailOpen, Send, Clock, Filter, MessageSquare } from 'lucide-react';

const STATUS_CONFIG = {
  unread: { label: 'Unread', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  read: { label: 'Read', color: '#A0A0A0', bg: 'rgba(160,160,160,0.1)' },
  replied: { label: 'Replied', color: '#10B981', bg: 'rgba(16,185,129,0.15)' },
};

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const ManageMessages = () => {
  const { messages, updateMessageStatus, deleteMessage, addReplyToMessage, adminUser } = useHotel();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState(null); // Used for viewing message
  const navigate = useNavigate();
  const { notify } = useHotel();


  const filtered = messages.filter(m => {
    const q = search.toLowerCase();
    const match = m.name.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
    return match && (filterStatus === 'all' || m.status === filterStatus);
  });

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  const handleOpenReply = (msg) => {
    navigate(`/admin/messages/reply/${msg.id}`);
  };


  return (
    <div>
      {/* Stats Cards */}
      <div style={S.statsGrid}>
        <div style={S.statCard}>
          <Mail size={20} color="#bc9c22" />
          <div>
            <div style={S.statLabel}>Total Messages</div>
            <div style={S.statValue}>{messages.length}</div>
          </div>
        </div>
        <div style={S.statCard}>
          <Clock size={20} color="#F59E0B" />
          <div>
            <div style={S.statLabel}>Unread</div>
            <div style={S.statValue}>{unreadCount}</div>
          </div>
        </div>
        <div style={S.statCard}>
          <MessageSquare size={20} color="#10B981" />
          <div>
            <div style={S.statLabel}>Replied</div>
            <div style={S.statValue}>{messages.filter(m => m.status === 'replied').length}</div>
          </div>
        </div>
      </div>

      <div className="glass" style={S.mainContainer}>
        <div style={S.tableHeader}>
          <div style={S.searchWrapper}>
            <Search size={16} color="#7a6535" />
            <input 
              placeholder="Search by sender or subject..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={S.searchInput}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
            <Filter size={14} color="#7a6535" />
            {['all', 'unread', 'read', 'replied'].map(f => (
              <button 
                key={f} 
                onClick={() => setFilterStatus(f)}
                style={{
                  ...S.filterBtn,
                  backgroundColor: filterStatus === f ? '#bc9c22' : 'transparent',
                  color: filterStatus === f ? '#FFF' : '#7a6535',
                  borderColor: filterStatus === f ? '#bc9c22' : 'rgba(188,156,34,0.3)'
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>SENDER</th>
                <th>SUBJECT</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: '#7a6535' }}>
                    No messages found matching your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map(m => (
                  <tr key={m.id}>
                    <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#2c1f05' }}>{m.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#7a6535' }}>{m.email}</div>
                    </td>
                    <td>
                      <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {m.subject}
                      </div>
                    </td>
                    <td>
                      <span style={{ 
                        ...S.statusBadge, 
                        backgroundColor: STATUS_CONFIG[m.status].bg,
                        color: STATUS_CONFIG[m.status].color
                      }}>
                        {STATUS_CONFIG[m.status].label}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => setSelected(m)} className="admin-action-btn" title="View Details">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => handleOpenReply(m)} className="admin-action-btn" style={{ color: '#bc9c22' }} title="Reply">
                          <MessageSquare size={16} />
                        </button>
                        <button onClick={() => deleteMessage(m.id)} className="admin-action-btn danger" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW MODAL */}
      {selected && (
        <div style={S.modalOverlay}>
          <div className="glass" style={S.modalContent}>
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>Message Details</h3>
              <button onClick={() => setSelected(null)} style={S.closeBtn}><X size={20} /></button>
            </div>
            <div style={S.modalBody}>
              <div style={S.detailHeader}>
                <div style={S.avatarLarge}>{selected.name.charAt(0).toUpperCase()}</div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{selected.name}</h4>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={S.contactItem}><Mail size={12} /> {selected.email}</span>
                    <span style={S.contactItem}><Phone size={12} /> {selected.phone}</span>
                    <span style={S.contactItem}><Clock size={12} /> {fmt(selected.createdAt)}</span>
                  </div>
                </div>
              </div>
              
              <div style={S.messageBox}>
                <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#584910', fontSize: '0.9rem' }}>SUBJECT: {selected.subject}</div>
                <div style={S.messageText}>{selected.message}</div>
              </div>

              {selected.replies && selected.replies.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <h5 style={S.sectionLabel}>REPLY HISTORY</h5>
                  <div style={S.replyList}>
                    {selected.replies.map((r, i) => (
                      <div key={i} style={{ ...S.replyItem, borderLeftColor: r.isAutoReply ? '#A0A0A0' : '#bc9c22' }}>
                        <div style={S.replyMeta}>
                          <span>{r.isAutoReply ? 'SYSTEM AUTO-REPLY' : `${adminUser.name.toUpperCase()} (ADMIN)`}</span>
                          <span>{fmt(r.sentAt)}</span>
                        </div>
                        <div style={S.replyText} dangerouslySetInnerHTML={{ __html: r.text }} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div style={S.modalFooter}>
              <button onClick={() => setSelected(null)} style={S.btnSecondary}>Close</button>
              <button onClick={() => { setSelected(null); handleOpenReply(selected); }} style={S.btnPrimary}>
                Reply Now
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

const S = {
  title: { fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#584910' },
  unreadBadge: { backgroundColor: 'rgba(245,158,11,0.15)', color: '#92660a', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 },
  
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' },
  statCard: { backgroundColor: '#FFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(188,156,34,0.15)', display: 'flex', alignItems: 'center', gap: '1.2rem', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' },
  statLabel: { fontSize: '0.75rem', color: '#7a6535', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' },
  statValue: { fontSize: '1.5rem', fontWeight: 700, color: '#2c1f05', marginTop: '0.2rem' },

  mainContainer: { borderRadius: '12px', border: '1px solid rgba(188,156,34,0.18)', background: 'rgba(255,255,255,0.85)', overflow: 'hidden' },
  tableHeader: { padding: '1.5rem', borderBottom: '1px solid rgba(188,156,34,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' },
  searchWrapper: { display: 'flex', alignItems: 'center', gap: '0.8rem', backgroundColor: '#F8F9FA', border: '1px solid rgba(188,156,34,0.2)', borderRadius: '6px', padding: '8px 15px', flex: 1, maxWidth: '400px' },
  searchInput: { border: 'none', background: 'none', outline: 'none', fontSize: '0.9rem', color: '#2c1f05', width: '100%' },
  filterBtn: { padding: '6px 15px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', border: '1px solid', transition: 'all 0.2s' },

  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, display: 'inline-block' },

  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  modalContent: { backgroundColor: '#FFF', borderRadius: '16px', width: '600px', maxWidth: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' },
  modalHeader: { padding: '1.5rem 2rem', borderBottom: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { margin: 0, fontSize: '1.2rem', color: '#584910', fontFamily: 'var(--font-heading)' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#7a6535' },
  modalBody: { padding: '2rem', overflowY: 'auto', flex: 1 },
  modalFooter: { padding: '1.5rem 2rem', borderTop: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' },

  detailHeader: { display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px dashed rgba(188,156,34,0.3)' },
  avatarLarge: { width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#bc9c22', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700 },
  contactItem: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#7a6535' },
  messageBox: { backgroundColor: '#F9FAFB', borderRadius: '8px', padding: '1.5rem', border: '1px solid #E5E7EB' },
  messageText: { lineHeight: 1.6, fontSize: '0.95rem', color: '#374151' },
  sectionLabel: { fontSize: '0.7rem', fontWeight: 800, color: '#bc9c22', margin: '0 0 1rem 0', letterSpacing: '1px' },
  replyList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  replyItem: { padding: '1rem', backgroundColor: '#F3F4F6', borderRadius: '8px', borderLeft: '4px solid' },
  replyMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', fontWeight: 700, color: '#584910', marginBottom: '0.5rem' },
  replyText: { fontSize: '0.88rem', color: '#374151' },
  
  fieldLabel: { display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#7a6535', marginBottom: '0.5rem', textTransform: 'uppercase' },
  readOnlyField: { padding: '10px 15px', backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '4px', fontSize: '0.9rem', color: '#2c1f05' },
  btnPrimary: { backgroundColor: '#bc9c22', color: '#FFF', border: 'none', padding: '0 25px', height: '34px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' },
  btnSecondary: { backgroundColor: 'transparent', border: '1px solid rgba(188,156,34,0.3)', color: '#7a6535', padding: '0 25px', height: '34px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

export default ManageMessages;
