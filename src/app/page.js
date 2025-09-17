'use client';

import { useState } from 'react';

export default function Home() {
  const [nombre, setNombre] = useState('');
  const [pass, setPass] = useState('');
  const [logged, setLogged] = useState(false);
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [decrypted, setDecrypted] = useState({});
  const [error, setError] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error de login');
        return;
      }
      setLogged(true);
      await loadPersonas();
    } catch (err) {
      setError('Error en la petición');
    }
  }

  async function loadPersonas() {
    setLoading(true);
    try {
      const res = await fetch('/api/personas');
      const data = await res.json();
      if (res.ok) {
        setPersonas(data.personas);
      } else {
        setError(data.message || 'No se pudo cargar');
      }
    } catch (err) {
      setError('Error al cargar personas');
    } finally {
      setLoading(false);
    }
  }

  async function handleReveal(id, campo) {
    const key = `${id}-${campo}`;
    // si ya está desencriptado, ocultarlo
    if (decrypted[key]) {
      setDecrypted(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      return;
    }

    try {
      const res = await fetch('/api/desencriptar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, campo }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Error al desencriptar');
        return;
      }
      setDecrypted(prev => ({ ...prev, [key]: data.valor }));
    } catch (err) {
      alert('Error en la petición de desencriptado');
    }
  }

  if (!logged) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
        <form className="form" onSubmit={handleLogin}>
          <p className="form-title">Iniciar sesión</p>
          <div className="input-container">
            <input
              type="text"
              placeholder="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="input-container">
            <input
              type="password"
              placeholder="Contraseña"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="submit">Ingresar</button>
          {error && <p style={{ color: 'red' }}>{error}</p>}
        </form>
      </div>
    );
  }

 return (
  <div className="min-h-screen bg-gray-100 p-6 flex justify-center items-start">
    <div className="form" style={{ maxWidth: 1000 }}>
      <h2 className="form-title">Lista de personas</h2>

      {loading ? (
        <p style={{ textAlign: 'center', marginTop: '1rem' }}>Cargando...</p>
      ) : (
        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 12 }}>Documento</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 12 }}>Nombre</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 12, minWidth: 250 }}>Correo (cifrado)</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 12, minWidth: 180 }}>Celular (cifrado)</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 12 }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {personas.map(p => (
                <tr key={p.id}>
                  <td style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>{p.documento}</td>
                  <td style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>{p.nombre}</td>
                  <td style={{ padding: 12, borderBottom: '1px solid #f0f0f0', wordBreak: 'break-all' }}>
                    {p.correo_enc || ''}
                  </td>
                  <td style={{ padding: 12, borderBottom: '1px solid #f0f0f0', wordBreak: 'break-all' }}>
                    {p.celular_enc || ''}
                  </td>
                  <td style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>
                    <button
                      onClick={() => handleReveal(p.id, 'correo')}
                      className="submit"
                      style={{ marginBottom: 4, fontSize: '0.75rem', padding: '0.5rem 0.75rem' }}
                    >
                      {decrypted[`${p.id}-correo`] ? 'Ocultar correo' : 'Revelar correo'}
                    </button>
                    <button
                      onClick={() => handleReveal(p.id, 'celular')}
                      className="submit"
                      style={{ fontSize: '0.75rem', padding: '0.5rem 0.75rem' }}
                    >
                      {decrypted[`${p.id}-celular`] ? 'Ocultar celular' : 'Revelar celular'}
                    </button>

                    {decrypted[`${p.id}-correo`] && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#111' }}>
                        Correo: {decrypted[`${p.id}-correo`]}
                      </div>
                    )}
                    {decrypted[`${p.id}-celular`] && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#111' }}>
                        Celular: {decrypted[`${p.id}-celular`]}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);

}

