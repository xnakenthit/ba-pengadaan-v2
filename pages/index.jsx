export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Generator Berita Acara Pokja PBJ</h1>
      <p>Aplikasi otomatisasi dokumen pengadaan barang & jasa.</p>
      <form onSubmit={(e) => { e.preventDefault(); alert('Data berhasil disiapkan!'); }}>
        <div style={{ marginBottom: '1rem' }}>
          <label>Nama Paket:</label><br />
          <input type="text" style={{ width: '100%', padding: '8px' }} required />
        </div>
        <button type="submit" style={{ padding: '10px 20px', background: '#0070f3', color: '#fff', border: 'none' }}>
          Generate Dokumen
        </button>
      </form>
    </div>
  );
}