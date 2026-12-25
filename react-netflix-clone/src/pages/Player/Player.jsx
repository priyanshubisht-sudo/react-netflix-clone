import React, { useEffect, useState } from 'react'
import './Player.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

export const Player = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const token = import.meta.env.VITE_TMDB_TOKEN;

  const [video, setVideo] = useState(null);
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    const controller = new AbortController();

    const fetchVideo = async () => {
      setVideo(null);
      setStatus('Loading...');

      try {
        const response = await fetch(
          `https://api.tmdb.org/3/movie/${id}/videos?language=en-US`,
          {
            headers: { accept: 'application/json', Authorization: `Bearer ${token}` },
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
          }
        );
        if (!response.ok) throw new Error(`TMDB request failed (${response.status}).`);

        const data = await response.json();
        const videos = (data.results || []).filter((v) => v.site === 'YouTube');
        const best = videos.find((v) => v.type === 'Trailer') || videos[0];

        if (best) setVideo(best);
        else setStatus('No trailer available for this movie.');
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Unable to load trailer:', error);
        setStatus('Could not load the trailer.');
      }
    };

    fetchVideo();
    return () => controller.abort();
  }, [id, token]);

  const formattedDate = video?.published_at
    ? new Date(video.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  };

  return (
    <div className='player'>
      <div className="player-topbar">
        <img src={back_arrow_icon} alt="Back" onClick={goBack} />
        <span className="player-label">Now Playing</span>
      </div>

      <div className="player-stage">
        <div className="player-glow"></div>

        <div className="player-frame">
          {video
            ? <iframe
                src={`https://www.youtube.com/embed/${video.key}`}
                title={video.name}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              ></iframe>
            : <p>{status}</p>}
        </div>

        {video && (
          <div className="player-info">
            <h1 className="player-name">{video.name}</h1>
            <div className="player-meta">
              <span className="player-type">{video.type}</span>
              <span className="player-date">{formattedDate}</span>
              <span className="player-hd">HD</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Player