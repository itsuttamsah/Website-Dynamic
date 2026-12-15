import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Save, RotateCcw, Plus, Trash2 } from 'lucide-react';

const ManageMenu = () => {
  const { menuLinks, setMenuLinks, notify } = useHotel();

  const initRows = () =>
    menuLinks.map((link, i) => ({
      ...link,
      order: link.order ?? i + 1,
      visible: link.visible !== false,
    }));

  const [rows, setRows] = useState(initRows);

  const handleChange = (index, field, value) => {
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: value };
    setRows(updated);
  };

  const handleToggle = (index, visible) => {
    const updated = [...rows];
    updated[index].visible = visible;
    setRows(updated);
  };

  const handleAddRow = () => {
    setRows([
      ...rows,
      {
        name: 'New Menu Item',
        path: '/',
        label: 'New Menu Item',
        order: rows.length + 1,
        visible: true,
        dropdown: [],
      },
    ]);
  };

  const handleDelete = (index) => {
    setRows(rows.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setRows(initRows());
    notify('Changes have been reset.', 'success');
  };

  const handleSave = () => {
    const sorted = [...rows].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setMenuLinks(sorted);
    notify('Menu configuration saved successfully!', 'success');
  };

  return (
    <div style={S.page}>
      {/* Top Bar */}
      <div style={S.topBar}>
        <h2 style={S.title}>Menu Configuration</h2>
        <div style={S.topActions}>
          <button onClick={handleReset} style={S.resetBtn}>Reset</button>
          <button onClick={handleSave} style={S.saveBtn}>Save</button>
        </div>
      </div>

      {/* Table */}
      <div className="glass" style={S.tableCard}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={{ ...S.th, width: '60px' }}>S.NO</th>
              <th style={S.th}>MENU NAME</th>
              <th style={S.th}>LABEL</th>
              <th style={{ ...S.th, width: '120px' }}>ORDER NO</th>
              <th style={{ ...S.th, width: '160px', textAlign: 'center' }}>SHOW / HIDE</th>
              <th style={{ ...S.th, width: '60px' }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} style={S.tr}>
                <td style={{ ...S.td, textAlign: 'center', fontWeight: 700, color: '#bc9c22' }}>
                  {index + 1}
                </td>
                <td style={S.td}>
                  <input
                    style={S.input}
                    value={row.name}
                    onChange={e => handleChange(index, 'name', e.target.value)}
                    placeholder="Menu Name"
                  />
                </td>
                <td style={S.td}>
                  <input
                    style={S.input}
                    value={row.label || row.name}
                    onChange={e => handleChange(index, 'label', e.target.value)}
                    placeholder="Label (displayed in navbar)"
                  />
                </td>
                <td style={S.td}>
                  <input
                    style={{ ...S.input, textAlign: 'center' }}
                    type="number"
                    min="1"
                    value={row.order}
                    onChange={e => handleChange(index, 'order', parseInt(e.target.value) || 1)}
                  />
                </td>
                <td style={{ ...S.td, textAlign: 'center' }}>
                  <div style={S.toggleGroup}>
                    <button
                      onClick={() => handleToggle(index, true)}
                      style={{ ...S.toggleBtn, ...(row.visible ? S.showActive : S.showInactive) }}
                    >
                      Show
                    </button>
                    <button
                      onClick={() => handleToggle(index, false)}
                      style={{ ...S.toggleBtn, ...(!row.visible ? S.hideActive : S.hideInactive) }}
                    >
                      Hide
                    </button>
                  </div>
                </td>
                <td style={{ ...S.td, textAlign: 'center' }}>
                  <button onClick={() => handleDelete(index)} style={S.deleteBtn} title="Remove">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Row */}
      <div style={S.addRow}>
        <button onClick={handleAddRow} style={S.addBtn}>Add Menu Item</button>
      </div>
    </div>
  );
};

const S = {
  page: { padding: '1rem 0' },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    fontFamily: 'var(--font-heading)',
    color: '#584910',
    margin: 0,
  },
  topActions: { display: 'flex', gap: '0.8rem' },
  resetBtn: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.55rem 1.4rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(188,156,34,0.4)',
    borderRadius: '6px',
    color: '#7a6535',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
  },
  saveBtn: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.55rem 1.4rem',
    backgroundColor: '#bc9c22',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
    boxShadow: '0 4px 12px rgba(188,156,34,0.25)',
  },
  tableCard: {
    borderRadius: '12px',
    border: '1px solid rgba(188,156,34,0.2)',
    background: 'rgba(255,255,255,0.85)',
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '0.9rem 1.2rem',
    backgroundColor: 'rgba(88,73,16,0.05)',
    textAlign: 'left',
    fontSize: '0.7rem',
    fontWeight: 800,
    color: '#7a6535',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    borderBottom: '2px solid rgba(188,156,34,0.15)',
  },
  tr: {
    borderBottom: '1px solid rgba(188,156,34,0.08)',
    transition: 'background 0.2s',
  },
  td: {
    padding: '0.7rem 1.2rem',
    fontSize: '0.93rem',
    color: '#584910',
    verticalAlign: 'middle',
  },
  input: {
    width: '100%',
    padding: '7px 10px',
    border: '1px solid rgba(188,156,34,0.25)',
    borderRadius: '5px',
    fontSize: '0.88rem',
    color: '#2c1f05',
    backgroundColor: '#fff',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  toggleGroup: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
  },
  toggleBtn: {
    padding: '4px 12px',
    borderRadius: '4px',
    fontSize: '0.78rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.2s',
  },
  showActive:   { backgroundColor: '#bc9c22', color: '#fff' },
  showInactive: { backgroundColor: 'rgba(188,156,34,0.1)', color: '#bc9c22' },
  hideActive:   { backgroundColor: '#584910', color: '#fff' },
  hideInactive: { backgroundColor: 'rgba(88,73,16,0.07)', color: '#584910' },
  deleteBtn: {
    padding: '5px 7px',
    backgroundColor: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.15)',
    borderRadius: '4px',
    cursor: 'pointer',
    color: '#EF4444',
    display: 'flex', alignItems: 'center',
  },
  addRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '1rem',
  },
  addBtn: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.6rem 1.5rem',
    backgroundColor: 'transparent',
    border: '1px dashed rgba(188,156,34,0.5)',
    borderRadius: '6px',
    color: '#bc9c22',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.88rem',
  },
};

export default ManageMenu;
