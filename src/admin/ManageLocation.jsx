import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { MapPin, Plane, Train, Car, Save, Plus, Trash2, Map } from 'lucide-react';

const ICON_OPTIONS = {
  MapPin: MapPin,
  Plane: Plane,
  Train: Train,
  Car: Car
};

const ManageLocation = () => {
  const { locationSettings, setLocationSettings, notify } = useHotel();
  const [formData, setFormData] = useState(locationSettings);

  const handleSave = () => {
    setLocationSettings(formData);
    notify('Location settings updated successfully!', 'success');
  };

  const addLandmark = () => {
    setFormData({
      ...formData,
      landmarks: [...formData.landmarks, { name: '', distance: '', type: 'MapPin' }]
    });
  };

  const removeLandmark = (index) => {
    const newLandmarks = formData.landmarks.filter((_, i) => i !== index);
    setFormData({ ...formData, landmarks: newLandmarks });
  };

  const updateLandmark = (index, field, value) => {
    const newLandmarks = [...formData.landmarks];
    newLandmarks[index] = { ...newLandmarks[index], [field]: value };
    setFormData({ ...formData, landmarks: newLandmarks });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Manage Location & Landmarks</h2>
        <button onClick={handleSave} style={styles.saveBtn}>
          Save All Changes
        </button>
      </div>

      <div style={styles.grid}>
        {/* Basic Info */}
        <div className="glass" style={styles.card}>
          <h3 style={styles.cardTitle}>Page Content</h3>
          <div style={styles.formGroup}>
            <label style={styles.label}>Subtitle</label>
            <input 
              style={styles.input} 
              value={formData.subtitle} 
              onChange={e => setFormData({...formData, subtitle: e.target.value})}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Main Title</label>
            <input 
              style={styles.input} 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Intro Title</label>
            <input 
              style={styles.input} 
              value={formData.introTitle} 
              onChange={e => setFormData({...formData, introTitle: e.target.value})}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Intro Description</label>
            <textarea 
              style={{...styles.input, minHeight: '120px'}} 
              value={formData.introDesc} 
              onChange={e => setFormData({...formData, introDesc: e.target.value})}
            />
          </div>
        </div>

        {/* Map Integration */}
        <div className="glass" style={styles.card}>
          <h3 style={styles.cardTitle}><Map size={18} /> Interactive Map</h3>
          <div style={styles.formGroup}>
            <label style={styles.label}>Google Maps Embed URL (Iframe Src)</label>
            <textarea 
              style={{...styles.input, minHeight: '80px'}} 
              placeholder="Paste the 'src' URL or the full <iframe> tag from Google Maps here..."
              value={formData.mapEmbedUrl} 
              onChange={e => {
                const val = e.target.value;
                if (val.includes('<iframe')) {
                  const match = val.match(/src="([^"]+)"/);
                  if (match && match[1]) {
                    setFormData({...formData, mapEmbedUrl: match[1]});
                    return;
                  }
                }
                setFormData({...formData, mapEmbedUrl: val});
              }}
            />
            <p style={styles.helpText}>Tip: You can paste the full <b>Embed HTML</b> from Google Maps; we will automatically extract the URL for you.</p>
          </div>
          {formData.mapEmbedUrl && (
            <div style={styles.mapPreview}>
              <iframe 
                src={formData.mapEmbedUrl} 
                width="100%" 
                height="150" 
                style={{ border: 0, borderRadius: '8px' }} 
                allowFullScreen="" 
                loading="lazy"
              ></iframe>
            </div>
          )}
        </div>
      </div>

      {/* Landmarks Management */}
      <div className="glass" style={{...styles.card, marginTop: '2rem'}}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h3 style={{...styles.cardTitle, margin: 0}}>Key Landmarks & Distances</h3>
          <button onClick={addLandmark} style={styles.addBtn}>
            <Plus size={16} style={{marginRight: '6px'}} /> Add Landmark
          </button>
        </div>

        <div style={styles.landmarksList}>
          {formData.landmarks.map((mark, index) => (
            <div key={index} style={styles.landmarkItem}>
              <div style={styles.markFields}>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Landmark Name</label>
                  <input 
                    style={styles.input} 
                    value={mark.name} 
                    onChange={e => updateLandmark(index, 'name', e.target.value)}
                    placeholder="e.g. International Airport"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Distance/Time</label>
                  <input 
                    style={styles.input} 
                    value={mark.distance} 
                    onChange={e => updateLandmark(index, 'distance', e.target.value)}
                    placeholder="e.g. 20 mins drive"
                  />
                </div>
                <div style={{ width: '150px' }}>
                  <label style={styles.label}>Icon Type</label>
                  <select 
                    style={styles.input} 
                    value={mark.type} 
                    onChange={e => updateLandmark(index, 'type', e.target.value)}
                  >
                    <option value="MapPin">Location Pin</option>
                    <option value="Plane">Airport / Plane</option>
                    <option value="Train">Station / Train</option>
                    <option value="Car">Road / Car</option>
                  </select>
                </div>
                <button onClick={() => removeLandmark(index)} style={styles.deleteBtn} title="Remove">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '1rem 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontSize: '1.5rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0 },
  saveBtn: { backgroundColor: '#bc9c22', color: '#FFF', border: 'none', padding: '0 1.5rem', height: '34px', borderRadius: '0px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  grid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' },
  card: { padding: '2rem', borderRadius: '12px', border: '1px solid rgba(188, 156, 34, 0.2)' },
  cardTitle: { fontSize: '1.1rem', color: '#584910', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' },
  formGroup: { marginBottom: '1.5rem' },
  label: { display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#bc9c22', textTransform: 'uppercase', marginBottom: '0.5rem' },
  input: { width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.8)', border: '1px solid rgba(188, 156, 34, 0.2)', borderRadius: '6px', fontSize: '0.95rem', outline: 'none' },
  helpText: { fontSize: '0.8rem', color: '#7a6535', marginTop: '0.5rem' },
  mapPreview: { marginTop: '1rem', border: '1px solid rgba(188,156,34,0.1)', borderRadius: '10px', overflow: 'hidden' },
  addBtn: { backgroundColor: 'transparent', border: '1px solid #bc9c22', color: '#bc9c22', padding: '0 1rem', height: '34px', borderRadius: '0px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 },
  landmarksList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  landmarkItem: { padding: '1.5rem', backgroundColor: 'rgba(188,156,34,0.05)', borderRadius: '8px', border: '1px solid rgba(188,156,34,0.1)' },
  markFields: { display: 'flex', gap: '1.5rem', alignItems: 'flex-end' },
  deleteBtn: { backgroundColor: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', paddingBottom: '10px', fontWeight: 600, fontSize: '0.8rem' }
};

export default ManageLocation;
