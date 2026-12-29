export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#f8fafc',
      padding: '2rem',
      fontFamily: 'sans-serif'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'rgba(30, 41, 59, 0.7)',
        backdropFilter: 'blur(10px)',
        padding: '2.5rem',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <h1 style={{ textAlign: 'center', fontSize: '1.8rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          BA Generator Pro
        </h1>
        <p style={{ textAlign: 'center', opacity: '0.7', marginBottom: '2rem' }}>Otomatisasi Dokumen Pengadaan</p>
        
        <form onSubmit={(e) => { e.preventDefault(); alert('Generating...'); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#94a3b8' }}>Nama Paket Pekerjaan</label>
            <input type="text" style={{ 
              width: '100%', 
              padding: '12px', 
              borderRadius: '8px', 
              border: '1px solid #334155', 
              background: '#0f172a',
              color: 'white',
              boxSizing: 'border-box'
            }} placeholder="Masukkan nama paket..." required />
          </div>
          
          <button type="submit" style={{ 
            padding: '14px', 
            borderRadius: '8px', 
            border: 'none', 
            background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
            color: 'white',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            Generate Dokumen
          </button>
        </form>
      </div>
    </div>
  );
}
