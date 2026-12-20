import React, { useEffect, useState } from 'react'
import './Player.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { useNavigate, useParams } from 'react-router-dom'

export const Player = () => {

  const {id} = useParams();
  const navigate = useNavigate();

  const [apiData, setApiData] = useState({
    name: " ",
    key: " ",
    published_at: " ",
    type: " "
  })

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`
  }
};

useEffect(()=>{
  fetch(`https://api.themoviedb.org/3/movie/${id}/videos?language=en-US`, options)
  .then(res => res.json())
  .then(res => setApiData(res.results[0]))
  .catch(err => console.error(err));
},[])

const formattedDate = apiData.published_at
    ? new Date(apiData.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : ''

  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  }

  return (
    <div className='player'>
      <div className="player-topbar">
        <img src={back_arrow_icon} alt="Back" onClick={goBack}/>
        <span className="player-label">Now Playing</span>
      </div>

      <div className="player-stage">
        <div className="player-glow"></div>

        <div className="player-frame">
          <iframe
            src={`https://www.youtube.com/embed/${apiData.key}`}
            title='trailer'
            allowFullScreen>
          </iframe>
        </div>

        <div className="player-info">
          <h1 className="player-name">{apiData.name}</h1>
          <div className="player-meta">
            <span className="player-type">{apiData.type}</span>
            <span className="player-date">{formattedDate}</span>
            <span className="player-hd">HD</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Player