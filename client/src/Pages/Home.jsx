import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { IoStar, IoPlayCircleOutline, IoArrowForward, IoChevronDown } from "react-icons/io5";
import TrailersSection from '../Components/TrailersSection';
import MovieCard from '../Components/MovieCard';
import { reveal } from '../Lib/reveal';
import { isReleased } from '../Lib/utils';
import Preloader from '../Components/Loading';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  const heroImageRef = useRef(null);
  const heroContentRef = useRef(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies`);
        if (res.ok) {
          const data = await res.json();
          setMovies(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchMovies();
  }, []);

  // Filter Released Movies
  const releasedMovies = movies.filter(m => isReleased(m.release_date));

  // Pick a featured movie for the Hero section
  const featuredMovie = releasedMovies.find(m => m.title.includes("Avengers")) || releasedMovies[0];

  const formatRuntime = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  /* Hero parallax + fade on scroll */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onScroll = () => {
      const image = heroImageRef.current;
      const content = heroContentRef.current;
      if (!image || !content) return;
      const y = window.scrollY;
      image.style.transform = `translate3d(0, ${y * 0.22}px, 0)`;
      content.style.transform = `translate3d(0, ${y * -0.09}px, 0)`;
      content.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.72));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-white font-sans">

      {/* Hero Section */}
      {featuredMovie && (
        <div className="relative min-h-screen w-full overflow-hidden">
          <div ref={heroImageRef} className="hero-artwork absolute inset-0">
            <img
              src={featuredMovie.backdrop_path}
              alt={featuredMovie.title}
              className="hero-ken-burns w-full h-full object-cover opacity-60"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/70 to-transparent z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/40 z-10"></div>

          <div className="relative z-20 flex min-h-screen flex-col justify-center px-6 md:px-16 lg:px-24 pt-24 pb-20">
            <div ref={heroContentRef} className="max-w-2xl space-y-5">
              <div className="hero-entrance uppercase tracking-[0.2em] text-primary font-bold text-xs sm:text-sm" style={{ '--hero-delay': '80ms' }}>
                {featuredMovie.genres?.map(g => typeof g === 'object' ? g.name : g).slice(0, 3).join(" | ")}
              </div>
              <h1 className="hero-title-reveal text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight">{featuredMovie.title}</h1>

              <div className="hero-entrance flex items-center gap-3 text-sm text-slate-300 font-medium" style={{ '--hero-delay': '300ms' }}>
                <span className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  {new Date(featuredMovie.release_date).getFullYear()}
                </span>
                <span>{formatRuntime(featuredMovie.runtime)}</span>
              </div>

              <p className="hero-entrance text-base sm:text-lg text-slate-300 line-clamp-3 leading-relaxed max-w-xl" style={{ '--hero-delay': '400ms' }}>
                {featuredMovie.overview}
              </p>

              <div className="hero-entrance flex flex-wrap gap-4 pt-3" style={{ '--hero-delay': '520ms' }}>
                <Link
                  to={`/movies/${featuredMovie._id}`}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-dull hover:shadow-primary/40 active:scale-[0.98]"
                >
                  Get Ticket
                </Link>
                <button className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold backdrop-blur-md transition hover:border-white/40 hover:bg-white/10 active:scale-[0.98]">
                  <IoPlayCircleOutline className="text-xl" />
                  Watch Trailer
                </button>
              </div>
            </div>
          </div>

          <a
            href="#now-showing"
            aria-label="Scroll to Now Showing"
            className="hero-entrance absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 hover:text-white"
            style={{ '--hero-delay': '750ms' }}
          >
            <span>Scroll</span>
            <IoChevronDown className="scroll-cue-arrow text-base text-primary" />
          </a>
        </div>
      )}

      {/* Now Showing Section */}
      <div id="now-showing" className="scroll-mt-12 px-6 md:px-16 lg:px-24 py-16">
        <div ref={reveal} className="reveal-up flex items-end justify-between mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Now Showing</h2>
          <Link to="/movies" className="group text-slate-300 hover:text-primary text-sm font-medium flex items-center gap-1.5 transition-colors">
            View All <IoArrowForward className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? <Preloader /> : (
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 place-items-center">
            {releasedMovies.slice(0, 4).map((movie, index) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}
        <div className="flex justify-center mt-10">
          <Link to="/movies" className="btn-shimmer rounded-full bg-primary px-7 py-3 text-sm font-semibold shadow-lg shadow-primary/25 hover:bg-primary-dull transition-colors">Show more</Link>
        </div>
      </div>

      {/* Trailers Section */}
      <TrailersSection />

      {/* Footer Removed (Moved to Global Component) */}
    </div>
  );
};

export default Home;




