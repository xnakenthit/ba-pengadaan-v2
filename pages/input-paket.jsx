import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function InputPaket() {
  const [nama, setNama] = useState('');
  const [pagu, setPagu] = useState('');

  const simpanData = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('packages')
      .insert([{ nama_paket: nama, pagu: pagu }]);

    if (error) {
      alert('Gagal simpan: ' + error.message);
    } else {
      alert('Data paket berhasil disimpan!');
      setNama(''); setPagu('');
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '500px', margin: 'auto' }}>
      <h1>Input Data Pengadaan</h1>
      <form onSubmit={simpanData}>
        <input placeholder="Nama Paket" value={nama} onChange={(e) => setNama(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '8px' }} required />
        <input placeholder="Pagu Anggaran" type="number" value={pagu} onChange={(e) => setPagu(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '8px' }} required />
        <button type="submit" style={{ padding: '10px 20px', background: '#0070f3', color: 'white', border: 'none' }}>Simpan ke Database</button>
      </form>
    </div>
  );
}
