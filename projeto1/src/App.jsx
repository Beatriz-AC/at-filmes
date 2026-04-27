import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSearch, setLastSearch] = useState('');

  // Busca por nome
  const buscarFilmes = async () => {
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError(null);
    setSelected(null);

    try {
      const url = `https://imdb.iamidiotareyoutoo.com/search?q=${encodeURIComponent(searchTerm.trim())}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.ok && Array.isArray(data.description)) {
        setResults(data.description);
        setLastSearch(searchTerm.trim());
        localStorage.setItem('ultimoFilmePesquisado', searchTerm.trim());
      } else {
        setResults([]);
        setError('Nenhum resultado encontrado para esta busca.');
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao conectar com a API. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  // Busca de detalhes por ID
  const buscarDetalhes = async (imdbId) => {
    setLoading(true);
    setError(null);

    try {
      const url = `https://imdb.iamidiotareyoutoo.com/search?tt=${imdbId}`;
      const response = await fetch(url);
      const data = await response.json();
      setSelected(data);
    } catch (err) {
      console.error(err);
      setError('Erro ao carregar detalhes do filme.');
    } finally {
      setLoading(false);
    }
  };

  // Limpar busca (Desafio 5)
  const limparBusca = () => {
    setSearchTerm('');
    setResults([]);
    setSelected(null);
    setError(null);
  };

  // Carregar último filme salvo (Desafio 3)
  useEffect(() => {
    const ultimo = localStorage.getItem('ultimoFilmePesquisado');
    if (ultimo) setLastSearch(ultimo);
  }, []);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') buscarFilmes();
  };

  const imagemPadrao = 'https://via.placeholder.com/300x420/222/fff?text=Sem+Pôster';

  return (
    <div className="app">
      {/* Header */}
      <header>
        <div className="logo">
          🎬 <span>REACTFILMES</span>
        </div>
        <p style={{ color: '#bbb', marginTop: '8px' }}>
          Busque filmes e séries usando a API IMDb
        </p>
      </header>

      {/* Barra de busca */}
      <div className="search-bar">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Batman, Avatar, Spiderman, Harry Potter..."
          autoFocus
        />
        <button onClick={buscarFilmes} disabled={loading}>
          {loading ? '🔎 Buscando...' : '🔍 Buscar'}
        </button>
        <button className="btn-clear" onClick={limparBusca}>
          🗑️ Limpar
        </button>
      </div>

      {/* Status */}
      {loading && <div className="status">⏳ Carregando resultados...</div>}
      {error && <div className="status" style={{ color: '#ff4444' }}>{error}</div>}
      {!loading && results.length === 0 && searchTerm && (
        <div className="status">😕 Nenhum resultado encontrado</div>
      )}

      {/* Última busca salva */}
      {lastSearch && (
        <p style={{ textAlign: 'center', color: '#888', fontSize: '0.95rem', marginBottom: '1rem' }}>
          Última busca salva: <strong>"{lastSearch}"</strong>
        </p>
      )}

      {/* Resultados */}
      <div className="results">
        {results.map((item, index) => {
          const poster = item['#IMG_POSTER'] || imagemPadrao;
          const titulo = item['#TITLE'] || 'Sem título';
          const ano = item['#YEAR'] || 'N/A';
          const atores = item['#ACTORS'] || 'Atores não informados';
          const id = item['#IMDB_ID'];

          return (
            <div
              key={id || index}
              className="card"
              onClick={() => buscarDetalhes(id)}
            >
              <img
                src={poster}
                alt={titulo}
                onError={(e) => { e.target.src = imagemPadrao; }}
              />
              <div className="card-info">
                <h3>{titulo}</h3>
                <p>📅 {ano}</p>
                <p style={{ marginTop: '6px' }}>🎭 {atores}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="footer">
        API: imdb.iamidiotareyoutoo.com • Feito com React + Vite
      </div>
    </div>
  );
}

export default App;