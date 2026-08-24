import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader';
import eventService from '../../services/eventService';
import { ROUTES } from '../../routes/routeConfig';

const inputStyle = {
  width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0',
  borderRadius: 8, background: '#f8fafc', color: '#0f172a',
  fontSize: 14, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block', fontSize: 13, fontWeight: 600,
  color: '#374151', marginBottom: 6,
};

const groupStyle = { display: 'flex', flexDirection: 'column', marginBottom: 20 };

// Helper: format ISO date for datetime-local input
const toDatetimeLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const EditEvent = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category: '',
    status: 'Draft',
    videoUrl: '',
  });

  // Load existing event
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await eventService.getById(id);
        const ev = res.data;
        setForm({
          title:       ev.title        || '',
          description: ev.description  || '',
          date:        toDatetimeLocal(ev.date),
          location:    ev.location     || '',
          category:    ev.category     || '',
          status:      ev.status       || 'Draft',
          videoUrl:    ev.videoUrl     || '',
        });
      } catch (err) {
        setError('Could not load event data. ' + (err?.response?.data?.message || ''));
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await eventService.update(id, form);
      navigate(ROUTES.EVENTS);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
        <PageHeader title="Edit Event" subtitle="Loading event data..." />
        <div className="card" style={{ marginTop: 24, padding: 32, color: '#64748b', fontSize: 14 }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <PageHeader
        title="Edit Event"
        subtitle="Update event details. Changes are saved immediately to the database."
      />

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginTop: 24, padding: 32, maxWidth: 760 }}>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c',
              borderRadius: 8, padding: '10px 16px', marginBottom: 20, fontSize: 13,
            }}>
              {error}
            </div>
          )}

          {/* Title */}
          <div style={groupStyle}>
            <label style={labelStyle}>Event Title *</label>
            <input
              name="title" required value={form.title} onChange={handleChange}
              placeholder="e.g. SACRA Annual Anesthesia Research Symposium"
              style={inputStyle}
            />
          </div>

          {/* Description */}
          <div style={groupStyle}>
            <label style={labelStyle}>Description *</label>
            <textarea
              name="description" required value={form.description} onChange={handleChange}
              placeholder="Describe the event..."
              rows={4}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Date & Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={groupStyle}>
              <label style={labelStyle}>Date & Time *</label>
              <input
                name="date" type="datetime-local" required value={form.date} onChange={handleChange}
                style={inputStyle}
              />
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>Location</label>
              <input
                name="location" value={form.location} onChange={handleChange}
                placeholder="e.g. Kibogora Polytechnic Auditorium"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Category & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={groupStyle}>
              <label style={labelStyle}>Category</label>
              <input
                name="category" value={form.category} onChange={handleChange}
                placeholder="e.g. Workshop, Seminar, Outreach"
                style={inputStyle}
              />
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={inputStyle}>
                <option value="Draft">Draft</option>
                <option value="Live">Live</option>
                <option value="Past">Past</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* YouTube Video URL */}
          <div style={groupStyle}>
            <label style={labelStyle}>
              🎬 YouTube Video URL{' '}
              <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional)</span>
            </label>
            <input
              name="videoUrl" value={form.videoUrl} onChange={handleChange}
              placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              style={inputStyle}
            />
            {form.videoUrl && (
              <p style={{ marginTop: 6, fontSize: 12, color: '#10b981' }}>
                ✓ Video URL attached — users will see a "Watch Recording" button on this event.
              </p>
            )}
            <p style={{ marginTop: 4, fontSize: 11, color: '#94a3b8' }}>
              Accepted formats: youtube.com/watch?v=..., youtu.be/..., youtube.com/embed/...
            </p>
          </div>

        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '10px 28px', background: saving ? '#93c5fd' : '#2563eb',
              color: '#fff', border: 'none', borderRadius: 10,
              fontSize: 14, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer',
            }}
          >
            {saving ? 'Saving...' : '✓ Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate(ROUTES.EVENTS)}
            style={{
              padding: '10px 24px', background: '#fff', color: '#374151',
              border: '1.5px solid #e2e8f0', borderRadius: 10,
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;
