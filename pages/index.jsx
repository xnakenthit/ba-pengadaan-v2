import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

function formatRupiah(value) {
  if (value === null || value === undefined || value === '') return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default function Home() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [participants, setParticipants] = useState({});
  const [participantForm, setParticipantForm] = useState({
    nama_peserta: '',
    npwp: '',
    alamat: '',
    harga_penawaran: '',
    harga_negosiasi: '',
  });
  const [savingParticipant, setSavingParticipant] = useState(false);

  const loadPackages = async () => {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase
      .from('packages')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setPackages(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const loadParticipants = async (packageId) => {
    const { data, error: fetchError } = await supabase
      .from('participants')
      .select('*')
      .eq('package_id', packageId);

    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setParticipants((prev) => ({ ...prev, [packageId]: data || [] }));
  };

  const toggleExpand = (packageId) => {
    if (expandedId === packageId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(packageId);
    setParticipantForm({
      nama_peserta: '',
      npwp: '',
      alamat: '',
      harga_penawaran: '',
      harga_negosiasi: '',
    });
    loadParticipants(packageId);
  };

  const handleDeletePackage = async (id, nama) => {
    if (!window.confirm(`Hapus paket "${nama}" beserta seluruh pesertanya?`)) return;
    const { error: deleteError } = await supabase.from('packages').delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    if (expandedId === id) setExpandedId(null);
    loadPackages();
  };

  const handleAddParticipant = async (e, packageId) => {
    e.preventDefault();
    setSavingParticipant(true);
    setError('');

    const payload = {
      package_id: packageId,
      nama_peserta: participantForm.nama_peserta.trim(),
      npwp: participantForm.npwp.trim() || null,
      alamat: participantForm.alamat.trim() || null,
      harga_penawaran: participantForm.harga_penawaran ? Number(participantForm.harga_penawaran) : null,
      harga_negosiasi: participantForm.harga_negosiasi ? Number(participantForm.harga_negosiasi) : null,
    };

    const { error: insertError } = await supabase.from('participants').insert([payload]);
    setSavingParticipant(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setParticipantForm({
      nama_peserta: '',
      npwp: '',
      alamat: '',
      harga_penawaran: '',
      harga_negosiasi: '',
    });
    loadParticipants(packageId);
  };

  const handleDeleteParticipant = async (packageId, participantId) => {
    const { error: deleteError } = await supabase
      .from('participants')
      .delete()
      .eq('id', participantId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    loadParticipants(packageId);
  };

  const totalPagu = packages.reduce((sum, item) => sum + (Number(item.pagu) || 0), 0);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>BA Generator Pro</h1>
            <p style={styles.subtitle}>Dashboard Otomatisasi Dokumen Berita Acara PBJ</p>
          </div>
          <Link href="/input-paket" style={styles.primaryBtn}>
            + Input Paket
          </Link>
        </div>

        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Paket</div>
            <div style={styles.statValue}>{packages.length}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Pagu Anggaran</div>
            <div style={styles.statValue}>{formatRupiah(totalPagu)}</div>
          </div>
        </div>

        {error && (
          <div style={styles.errorBox}>
            Gagal memuat / menyimpan data: {error}
          </div>
        )}

        {loading ? (
          <div style={styles.emptyBox}>Memuat data dari Supabase...</div>
        ) : packages.length === 0 ? (
          <div style={styles.emptyBox}>
            <p style={{ margin: '0 0 1rem 0' }}>Belum ada paket pengadaan.</p>
            <Link href="/input-paket" style={styles.primaryBtn}>
              Tambah Paket Pertama
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {packages.map((pkg) => {
              const isOpen = expandedId === pkg.id;
              const list = participants[pkg.id] || [];

              return (
                <div key={pkg.id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <div>
                      <h2 style={styles.pkgName}>{pkg.nama_paket}</h2>
                      <div style={styles.meta}>
                        {pkg.sirup_id && <span>SiRUP: {pkg.sirup_id}</span>}
                        {pkg.metode_pengadaan && <span>{pkg.metode_pengadaan}</span>}
                        {pkg.jenis_pengadaan && <span>{pkg.jenis_pengadaan}</span>}
                      </div>
                    </div>
                    <div style={styles.actions}>
                      <button
                        type="button"
                        onClick={() => toggleExpand(pkg.id)}
                        style={styles.secondaryBtn}
                      >
                        {isOpen ? 'Tutup Peserta' : 'Kelola Peserta'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePackage(pkg.id, pkg.nama_paket)}
                        style={styles.dangerBtn}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  <div style={styles.priceRow}>
                    <div>
                      <span style={styles.label}>Pagu: </span>
                      <strong>{formatRupiah(pkg.pagu)}</strong>
                    </div>
                    <div>
                      <span style={styles.label}>HPS: </span>
                      <strong>{formatRupiah(pkg.hps)}</strong>
                    </div>
                  </div>

                  {isOpen && (
                    <div style={styles.participantSection}>
                      <h3 style={styles.subHeading}>Daftar Peserta ({list.length})</h3>
                      {list.length === 0 ? (
                        <p style={styles.label}>Belum ada peserta untuk paket ini.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                          {list.map((p) => (
                            <div key={p.id} style={styles.participantRow}>
                              <div>
                                <div style={{ fontWeight: 600 }}>{p.nama_peserta}</div>
                                <div style={styles.metaSmall}>
                                  {p.npwp ? `NPWP: ${p.npwp}` : 'NPWP: -'} · Penawaran: {formatRupiah(p.harga_penawaran)} · Negosiasi: {formatRupiah(p.harga_negosiasi)}
                                </div>
                                {p.alamat && <div style={styles.metaSmall}>{p.alamat}</div>}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteParticipant(pkg.id, p.id)}
                                style={styles.dangerBtnSmall}
                              >
                                Hapus
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <form onSubmit={(e) => handleAddParticipant(e, pkg.id)} style={styles.participantForm}>
                        <input
                          style={styles.input}
                          placeholder="Nama Peserta / Penyedia *"
                          value={participantForm.nama_peserta}
                          onChange={(e) => setParticipantForm({ ...participantForm, nama_peserta: e.target.value })}
                          required
                        />
                        <input
                          style={styles.input}
                          placeholder="NPWP"
                          value={participantForm.npwp}
                          onChange={(e) => setParticipantForm({ ...participantForm, npwp: e.target.value })}
                        />
                        <input
                          style={styles.input}
                          placeholder="Alamat"
                          value={participantForm.alamat}
                          onChange={(e) => setParticipantForm({ ...participantForm, alamat: e.target.value })}
                        />
                        <input
                          style={styles.input}
                          type="number"
                          placeholder="Harga Penawaran (Rp)"
                          value={participantForm.harga_penawaran}
                          onChange={(e) => setParticipantForm({ ...participantForm, harga_penawaran: e.target.value })}
                        />
                        <input
                          style={styles.input}
                          type="number"
                          placeholder="Harga Negosiasi (Rp)"
                          value={participantForm.harga_negosiasi}
                          onChange={(e) => setParticipantForm({ ...participantForm, harga_negosiasi: e.target.value })}
                        />
                        <button type="submit" disabled={savingParticipant} style={styles.primaryBtnSmall}>
                          {savingParticipant ? 'Menyimpan...' : '+ Tambah Peserta'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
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
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  title: {
    margin: 0,
    fontSize: '1.8rem',
    background: 'linear-gradient(to right, #38bdf8, #818cf8)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    margin: '0.25rem 0 0 0',
    color: '#94a3b8',
    fontSize: '0.95rem',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  statCard: {
    background: 'rgba(30, 41, 59, 0.7)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
  },
  statLabel: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    marginBottom: '0.25rem',
  },
  statValue: {
    fontSize: '1.35rem',
    fontWeight: 700,
    color: '#f8fafc',
  },
  card: {
    background: 'rgba(30, 41, 59, 0.75)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '14px',
    padding: '1.25rem',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  pkgName: {
    margin: 0,
    fontSize: '1.15rem',
    color: '#f8fafc',
  },
  meta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginTop: '0.4rem',
    fontSize: '0.85rem',
    color: '#94a3b8',
  },
  metaSmall: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    marginTop: '0.15rem',
  },
  priceRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.5rem',
    marginTop: '0.9rem',
    fontSize: '0.95rem',
  },
  label: {
    color: '#94a3b8',
    fontSize: '0.9rem',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  primaryBtn: {
    display: 'inline-block',
    padding: '0.65rem 1.15rem',
    borderRadius: '8px',
    background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    color: '#fff',
    fontWeight: 600,
    textDecoration: 'none',
    fontSize: '0.92rem',
  },
  primaryBtnSmall: {
    padding: '0.6rem 1rem',
    borderRadius: '8px',
    border: 'none',
    background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
  },
  secondaryBtn: {
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    border: '1px solid #334155',
    background: '#0f172a',
    color: '#e2e8f0',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  dangerBtn: {
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    border: '1px solid rgba(248, 113, 113, 0.35)',
    background: 'rgba(239, 68, 68, 0.12)',
    color: '#fca5a5',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  dangerBtnSmall: {
    padding: '0.35rem 0.7rem',
    borderRadius: '6px',
    border: '1px solid rgba(248, 113, 113, 0.35)',
    background: 'rgba(239, 68, 68, 0.12)',
    color: '#fca5a5',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  errorBox: {
    background: 'rgba(239, 68, 68, 0.15)',
    border: '1px solid rgba(248, 113, 113, 0.4)',
    color: '#fecaca',
    padding: '0.9rem 1rem',
    borderRadius: '10px',
    marginBottom: '1rem',
    fontSize: '0.92rem',
  },
  emptyBox: {
    background: 'rgba(30, 41, 59, 0.7)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '14px',
    padding: '2.5rem',
    textAlign: 'center',
    color: '#94a3b8',
  },
  participantSection: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
  },
  subHeading: {
    margin: '0 0 0.75rem 0',
    fontSize: '0.95rem',
    color: '#cbd5e1',
  },
  participantRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    background: 'rgba(15, 23, 42, 0.65)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  },
  participantForm: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '0.6rem',
  },
  input: {
    padding: '0.55rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid #334155',
    background: '#0f172a',
    color: '#f8fafc',
    fontSize: '0.88rem',
    boxSizing: 'border-box',
  },
};
