import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

const INITIAL_FORM = {
  nama_paket: '',
  sirup_id: '',
  metode_pengadaan: 'Tender',
  jenis_pengadaan: 'Barang',
  pagu: '',
  hps: '',
};

export default function InputPaket() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const simpanData = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });

    const payload = {
      nama_paket: form.nama_paket.trim(),
      sirup_id: form.sirup_id.trim() || null,
      metode_pengadaan: form.metode_pengadaan,
      jenis_pengadaan: form.jenis_pengadaan,
      pagu: form.pagu ? Number(form.pagu) : null,
      hps: form.hps ? Number(form.hps) : null,
    };

    const { error } = await supabase.from('packages').insert([payload]);
    setSaving(false);

    if (error) {
      setStatus({ type: 'error', message: `Gagal simpan: ${error.message}` });
      return;
    }

    setStatus({ type: 'success', message: 'Data paket berhasil disimpan ke Supabase.' });
    setForm(INITIAL_FORM);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.topRow}>
          <Link href="/" style={styles.backLink}>
            ← Kembali ke Dashboard
          </Link>
        </div>

        <h1 style={styles.title}>Input Data Pengadaan</h1>
        <p style={styles.subtitle}>Tambahkan paket pengadaan baru ke database.</p>

        {status.message && (
          <div style={status.type === 'error' ? styles.errorBox : styles.successBox}>
            {status.message}
          </div>
        )}

        <form onSubmit={simpanData} style={styles.form}>
          <div>
            <label style={styles.label}>Nama Paket *</label>
            <input
              style={styles.input}
              placeholder="Contoh: Pengadaan Laptop Kantor"
              value={form.nama_paket}
              onChange={handleChange('nama_paket')}
              required
            />
          </div>

          <div>
            <label style={styles.label}>ID SiRUP</label>
            <input
              style={styles.input}
              placeholder="Contoh: 48291032"
              value={form.sirup_id}
              onChange={handleChange('sirup_id')}
            />
          </div>

          <div style={styles.grid}>
            <div>
              <label style={styles.label}>Metode Pengadaan</label>
              <select
                style={styles.input}
                value={form.metode_pengadaan}
                onChange={handleChange('metode_pengadaan')}
              >
                <option value="Tender">Tender</option>
                <option value="Tender Cepat">Tender Cepat</option>
                <option value="Seleksi">Seleksi</option>
                <option value="Pengadaan Langsung">Pengadaan Langsung</option>
                <option value="Penunjukan Langsung">Penunjukan Langsung</option>
                <option value="E-Purchasing">E-Purchasing</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Jenis Pengadaan</label>
              <select
                style={styles.input}
                value={form.jenis_pengadaan}
                onChange={handleChange('jenis_pengadaan')}
              >
                <option value="Barang">Barang</option>
                <option value="Pekerjaan Konstruksi">Pekerjaan Konstruksi</option>
                <option value="Jasa Konsultansi">Jasa Konsultansi</option>
                <option value="Jasa Lainnya">Jasa Lainnya</option>
              </select>
            </div>
          </div>

          <div style={styles.grid}>
            <div>
              <label style={styles.label}>Pagu Anggaran (Rp) *</label>
              <input
                style={styles.input}
                type="number"
                min="0"
                placeholder="0"
                value={form.pagu}
                onChange={handleChange('pagu')}
                required
              />
            </div>

            <div>
              <label style={styles.label}>HPS (Rp)</label>
              <input
                style={styles.input}
                type="number"
                min="0"
                placeholder="0"
                value={form.hps}
                onChange={handleChange('hps')}
              />
            </div>
          </div>

          <button type="submit" disabled={saving} style={styles.submitBtn}>
            {saving ? 'Menyimpan...' : 'Simpan ke Database'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    color: '#f8fafc',
    padding: '2rem 1rem',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  card: {
    maxWidth: '600px',
    margin: '0 auto',
    background: 'rgba(30, 41, 59, 0.75)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    padding: '2rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  },
  topRow: {
    marginBottom: '1rem',
  },
  backLink: {
    color: '#38bdf8',
    textDecoration: 'none',
    fontSize: '0.9rem',
  },
  title: {
    margin: 0,
    fontSize: '1.6rem',
    background: 'linear-gradient(to right, #38bdf8, #818cf8)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    margin: '0.3rem 0 1.5rem 0',
    color: '#94a3b8',
    fontSize: '0.92rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.4rem',
    fontSize: '0.88rem',
    color: '#cbd5e1',
  },
  input: {
    width: '100%',
    padding: '0.7rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #334155',
    background: '#0f172a',
    color: '#f8fafc',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
  },
  submitBtn: {
    marginTop: '0.4rem',
    padding: '0.85rem',
    borderRadius: '8px',
    border: 'none',
    background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    color: '#fff',
    fontWeight: 600,
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  errorBox: {
    background: 'rgba(239, 68, 68, 0.15)',
    border: '1px solid rgba(248, 113, 113, 0.4)',
    color: '#fecaca',
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  successBox: {
    background: 'rgba(34, 197, 94, 0.15)',
    border: '1px solid rgba(74, 222, 128, 0.4)',
    color: '#bbf7d0',
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
};
