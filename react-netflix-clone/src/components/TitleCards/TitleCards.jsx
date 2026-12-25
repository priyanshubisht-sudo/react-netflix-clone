import React, { useEffect, useRef, useState } from 'react'
import './TitleCards.css'
import { Link } from 'react-router-dom';

const TitleCards = ({ title, category }) => {

  const [apiData, setApiData] = useState([]);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const cardsRef = useRef();
  const token = import.meta.env.VITE_TMDB_TOKEN;

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    const fetchMovies = async () => {
      setLoading(true);
      setApiError('');
      setApiData([]);

      try {
        const response = await fetch(
          `https://api.tmdb.org/3/movie/${category || 'now_playing'}?language=en-US&page=1`,
          {
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${token}`
            },
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
          }
        );

        if (!response.ok) {
          throw new Error(`TMDB request failed (${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data.results)) {
          throw new Error('Unexpected response from TMDB.');
        }

        setApiData(data.results);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('TMDB fetch failed:', error);
        setApiError(error.name === 'TimeoutError'
          ? 'TMDB timed out. Your network may be blocking it.'
          : error.message);
      }
      setLoading(false);
    };

    fetchMovies();
    return () => controller.abort();
  }, [category, token]);

  useEffect(() => {
    const cardList = cardsRef.current;
    if (!cardList) return;

    const handleWheel = (event) => {
      event.preventDefault();
      cardList.scrollLeft += event.deltaY;
    };

    cardList.addEventListener('wheel', handleWheel, { passive: false });
    return () => cardList.removeEventListener('wheel', handleWheel);
  }, []);

  const renderCards = () => {
    if (!token) {
      return <p role="alert">TMDB API token is missing. Add VITE_TMDB_TOKEN to your .env file and restart Vite.</p>;
    }
    if (apiError) return <p role="alert">{apiError}</p>;
    if (loading) return <p>Loading...</p>;

    const movies = apiData.filter((card) => card.backdrop_path);
    if (movies.length === 0) return <p>No movies found.</p>;

    return movies.map((card) => (
      <Link to={`/player/${card.id}`} className="card" key={card.id}>
        <img src={`https://image.tmdb.org/t/p/w500${card.backdrop_path}`} alt={card.title} />
        <p>{card.title}</p>
      </Link>
    ));
  };

  return (
    <div className='title-cards'>
      <h2>{title || 'Popular on Netflix'}</h2>
      <div className="card-list" ref={cardsRef}>
        {renderCards()}
      </div>
    </div>
  )
}

export default TitleCards