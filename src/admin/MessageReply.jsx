import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Send, ArrowLeft, Mail, Clock, MessageSquare, User } from 'lucide-react';
import JoditEditor from 'jodit-react';

const MessageReply = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { messages, addReplyToMessage, notify, companyDetails } = useHotel();
  const [message, setMessage] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    const msg = messages.find(m => m.id === id);
    if (msg) {
      setMessage(msg);
      setReplyContent(`<p>Dear ${msg.name},</p><p><br></p><p>Thank you for contacting <strong>${companyDetails.displayName}</strong>. Regarding your inquiry about "${msg.subject}":</p><p><br></p><p><br></p><p>Regards,<br><strong>Management Team</strong><br>${companyDetails.displayName}</p>`);
    } else {
      notify('Message not found.', 'error');
      navigate('/admin/messages');
    }
  }, [id, messages, navigate, notify]);

  const editorConfig = {
    readonly: false,
    height: 400,
    placeholder: 'Type your reply here...',
    buttons: ['bold', 'italic', 'underline', 'strikethrough', 'eraser', '|', 'ul', 'ol', '|', 'font', 'fontsize', 'paragraph', '|', 'image', 'table', 'link', '|', 'align', 'undo', 'redo', '|', 'hr', 'source', 'fullsize'],
  };

  const handleSendReply = async () => {
    if (!replyContent.replace(/<[^>]*>?/gm, '').trim()) {
      notify('Please enter a reply message.', 'error');
      return;
    }
    setIsReplying(true);
    
    // Simulate sending time
    setTimeout(() => {
      addReplyToMessage(id, replyContent);
      setIsReplying(false);
      notify('Reply sent successfully!', 'success');
      navigate('/admin/messages');
    }, 1500);
  };

  if (!message) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading message details...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/admin/messages')} style={styles.backBtn}>
          Back to Messages
        </button>
        <h2 style={styles.title}>Reply to Message</h2>
      </div>

      <div style={styles.grid}>
        {/* Original Message Info */}
        <div style={styles.infoCol}>
          <div className="glass" style={styles.card}>
            <h3 style={styles.cardTitle}><MessageSquare size={18} /> Original Inquiry</h3>
            <div style={styles.infoItem}>
              <User size={16} color="#bc9c22" />
              <div>
                <label style={styles.label}>Sender</label>
                <div style={styles.value}>{message.name}</div>
              </div>
            </div>
            <div style={styles.infoItem}>
              <Mail size={16} color="#bc9c22" />
              <div>
                <label style={styles.label}>Email Address</label>
                <div style={styles.value}>{message.email}</div>
              </div>
            </div>
            <div style={styles.infoItem}>
              <Clock size={16} color="#bc9c22" />
              <div>
                <label style={styles.label}>Received On</label>
                <div style={styles.value}>{new Date(message.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <div style={{...styles.infoItem, borderBottom: 'none'}}>
              <div style={{ width: '100%' }}>
                <label style={styles.label}>Subject</label>
                <div style={{...styles.value, fontWeight: 700}}>{message.subject}</div>
                <div style={styles.messageBox}>
                  {message.message}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reply Editor */}
        <div style={styles.editorCol}>
          <div className="glass" style={styles.card}>
            <h3 style={styles.cardTitle}><Send size={18} /> Compose Reply</h3>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={styles.label}>Reply Subject</label>
              <div style={styles.readOnlyInput}>Re: {message.subject}</div>
            </div>
            <div style={{ marginBottom: '2rem' }}>
              <label style={styles.label}>Message Content</label>
              <div style={styles.editorWrapper}>
                <JoditEditor
                  value={replyContent}
                  config={editorConfig}
                  onBlur={newContent => setReplyContent(newContent)}
                />
              </div>
            </div>
            <div style={styles.actions}>
              <button 
                onClick={() => navigate('/admin/messages')} 
                style={styles.cancelBtn}
                disabled={isReplying}
              >
                Cancel
              </button>
              <button 
                onClick={handleSendReply} 
                style={styles.sendBtn}
                disabled={isReplying}
              >
                <Send size={18} />
                {isReplying ? 'Sending...' : 'Send Reply Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '1rem 0',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    marginBottom: '2rem',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#bc9c22',
    fontSize: '0.9rem',
    fontWeight: 600,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  title: {
    fontSize: '1.5rem',
    fontFamily: 'var(--font-heading)',
    color: '#584910',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '2rem',
    alignItems: 'start',
  },
  card: {
    padding: '2rem',
    borderRadius: '12px',
    border: '1px solid rgba(188, 156, 34, 0.2)',
  },
  cardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    fontSize: '1.1rem',
    color: '#584910',
    marginBottom: '2rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid rgba(188, 156, 34, 0.1)',
  },
  infoItem: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px dashed rgba(188, 156, 34, 0.1)',
  },
  label: {
    display: 'block',
    fontSize: '0.7rem',
    fontWeight: 800,
    color: '#bc9c22',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '0.4rem',
  },
  value: {
    fontSize: '0.95rem',
    color: '#2c1f05',
  },
  messageBox: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: 'rgba(88, 73, 16, 0.03)',
    borderRadius: '8px',
    fontSize: '0.9rem',
    lineHeight: 1.6,
    color: '#584910',
    fontStyle: 'italic',
  },
  readOnlyInput: {
    padding: '0.8rem 1rem',
    backgroundColor: 'rgba(0,0,0,0.02)',
    border: '1px solid rgba(188, 156, 34, 0.2)',
    borderRadius: '6px',
    fontSize: '0.95rem',
    color: '#584910',
    fontWeight: 600,
  },
  editorWrapper: {
    border: '1px solid rgba(188, 156, 34, 0.2)',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
  },
  cancelBtn: {
    padding: '0 2rem',
    height: '34px',
    borderRadius: '0px',
    border: '1px solid rgba(188, 156, 34, 0.3)',
    background: 'none',
    color: '#7a6535',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    padding: '0 2rem',
    height: '34px',
    borderRadius: '0px',
    background: '#bc9c22',
    color: '#FFF',
    border: 'none',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
};

export default MessageReply;
