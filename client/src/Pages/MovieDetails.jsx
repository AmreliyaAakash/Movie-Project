import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, Play, Ticket, X } from 'lucide-react';
import { IoStar } from "react-icons/io5";
import { dummyShowsData } from '../assets/assets';
import { formatCurrency, getImageUrl } from '../Lib/utils';
import { showtimesFor } from '../Lib/showtimes';
import { reveal } from '../Lib/reveal';
import timeFormat from '../Lib/TimeFormate';

// plain numbers are rupee amounts; other text is shown as typed, with a trailing "(...)" muted
const money = (value) => {
  if (Number(value) > 0) return formatCurrency(value);
  if (!value || value === '0') return null;
  const [, main, note] = value.match(/^(.*?)\s*(\(.*\))?$/);
  return <>{main} {note && <span className="font-normal text-slate-400">{note}</span>}</>;
};

const languageName = (code) =>
  /^[a-z]{2,3}$/i.test(code || '') ? new Intl.DisplayNames(['en'], { type: 'language' }).of(code) : code;

// Today and the next two days, in local time (en-CA prints YYYY-MM-DD, which the seat page URL expects)
const bookingDays = () => [0, 1, 2].map((offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return {
    value: date.toLocaleDateString('en-CA'),
    label: offset === 0 ? 'Today' : date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
  };
});

// backgrounds for cast members without a photo
const avatarColors = [
  'from-rose-500 to-orange-400', 'from-sky-500 to-indigo-600', 'from-amber-400 to-rose-500', 'from-violet-500 to-fuchsia-600',
  'from-emerald-400 to-teal-600', 'from-slate-600 to-indigo-800', 'from-pink-500 to-purple-600', 'from-cyan-400 to-blue-600',
];
const initials = (name = '') => name.split(' ').filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
const clock = (time) => new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const chip = (active) => `rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${active ? 'border-primary bg-primary/15 text-primary' : 'border-white/10 bg-white/5 hover:border-primary'}`;

const SectionTitle = ({ children }) => (
  <h2 ref={reveal} className="reveal-up flex items-center gap-3 text-2xl font-bold tracking-tight">
    <span className="h-6 w-1 rounded-full bg-primary" aria-hidden="true"></span>
    {children}
  </h2>
);

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const dialogRef = useRef(null);
  const trailerRef = useRef(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [booking, setBooking] = useState(() => ({ date: bookingDays()[0].value, time: null }));
  const backdropRef = useRef(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        // Try fetching from API first
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies/${id}`);
        if (res.ok) {
          setMovie(await res.json());
        } else {
          // Fallback to dummy data if API fails (e.g. for hardcoded demo movies)
          const foundMovie = dummyShowsData.find(m => m.id === parseInt(id));
          if (foundMovie) setMovie(foundMovie);
        }
      } catch (error) {
        console.error("Error fetching movie details:", error);
        setMovie(dummyShowsData.find(m => m.id === parseInt(id)));
      }
      window.scrollTo(0, 0);
    };

    fetchMovie();
  }, [id]);

  useEffect(() => {
    if (!movie) return;
    document.title = `${movie.title} (${movie.release_date?.slice(0, 4)}) — Angel CineWorld`;
    return () => { document.title = 'Angel CineWorld'; };
  }, [movie]);

  /* Countdown until release (null once released) */
  useEffect(() => {
    if (!movie) return;

    const tick = () => {
      const ms = new Date(movie.release_date).getTime() - Date.now();
      setTimeLeft(ms > 0 ? {
        d: Math.floor(ms / 86400000),
        h: Math.floor(ms / 3600000) % 24,
        m: Math.floor(ms / 60000) % 60,
        s: Math.floor(ms / 1000) % 60,
      } : null);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [movie]);

  /* Backdrop parallax */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => {
      if (backdropRef.current) backdropRef.current.style.transform = `translate3d(0, ${window.scrollY * 0.2}px, 0)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!movie) {
    return <div className="min-h-screen flex items-center justify-center bg-page text-white">Loading...</div>;
  }

  const releaseDate = new Date(movie.release_date);
  const times = showtimesFor(booking.date);
  const time = times.some((t) => t.time === booking.time) ? booking.time : times[0]?.time;
  const trailerClass = 'inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold backdrop-blur-md transition hover:border-white/40 hover:bg-white/10 active:scale-[0.98] cursor-pointer';
  const trailerLabel = (
    <>
      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/60">
        <Play size={10} className="ml-0.5 fill-white" />
      </span>
      Watch Trailer
    </>
  );
  const status = movie.status || (timeLeft ? 'Upcoming' : 'Released');
  const info = [
    ['Original Language', languageName(movie.original_language)],
    ['Status', (
      <span className="inline-flex items-center gap-2">
        {status === 'Released' && <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true"></span>}
        {status}
      </span>
    )],
    ['Budget', money(movie.budget)],
    ['Revenue', money(movie.revenue)],
    ['Format', movie.format],
    ['Certificate', movie.certificate && (
      <span className="inline-flex rounded-md border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-bold">{movie.certificate}</span>
    )],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen bg-page text-white font-sans">

      {/* Hero */}
      <section className="relative flex min-h-[76vh] w-full items-end overflow-hidden pt-28 pb-14 sm:min-h-[80vh] sm:pb-16">
        <div ref={backdropRef} className="hero-artwork hero-tropical absolute inset-0">
          <img src={getImageUrl(movie.backdrop_path)} alt="" className="hero-ken-burns h-full w-full object-cover opacity-50" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-page via-page/80 to-page/25"></div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-page via-page/40 to-transparent"></div>

        <div className="page-x relative z-10 flex w-full flex-col items-start gap-8 md:flex-row md:items-end md:gap-10">
          <div className="hero-entrance aspect-[2/3] w-48 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-2xl shadow-black/80 sm:w-56 md:w-64" style={{ '--hero-delay': '80ms' }}>
            <img src={getImageUrl(movie.poster_path)} alt={`${movie.title} poster`} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
          </div>

          <div className="min-w-0 flex-1 pb-1">
            <p className="hero-entrance text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm" style={{ '--hero-delay': '140ms' }}>
              {movie.genres?.map(g => g.name).join(' • ')}
            </p>
            <h1 className="hero-title-reveal mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl" style={{ '--hero-delay': '220ms' }}>
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="hero-entrance mt-2.5 text-base italic text-slate-300 sm:text-lg" style={{ '--hero-delay': '320ms' }}>
                &ldquo;{movie.tagline}&rdquo;
              </p>
            )}

            <div className="hero-entrance mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-300" style={{ '--hero-delay': '400ms' }}>
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <IoStar className="text-base text-primary" />
                {movie.vote_average ? Number(movie.vote_average).toFixed(1) : "N/A"}
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden="true"></span>
              <span className="inline-flex items-center gap-1.5"><Clock size={16} className="text-slate-400" />{timeFormat(movie.runtime)}</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden="true"></span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={16} className="text-slate-400" />
                {releaseDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <div className="hero-entrance mt-7 flex flex-wrap items-center gap-4" style={{ '--hero-delay': '500ms' }}>
              {timeLeft ? (
                <div className="rounded-full border border-primary/30 bg-black/60 px-6 py-3 text-sm font-semibold backdrop-blur-md">
                  <span className="mr-3 uppercase tracking-widest text-primary">Releasing In</span>
                  <span className="font-mono">{timeLeft.d}d {timeLeft.h}h {timeLeft.m}m {timeLeft.s}s</span>
                </div>
              ) : (
                <button
                  onClick={() => dialogRef.current.showModal()}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold shadow-lg shadow-primary/25 transition hover:bg-primary-dull hover:shadow-primary/40 active:scale-[0.98] cursor-pointer"
                >
                  <Ticket size={16} />
                  Book Tickets
                </button>
              )}
              {movie.trailer ? (
                <button onClick={() => { setTrailerOpen(true); trailerRef.current.showModal(); }} className={trailerClass}>{trailerLabel}</button>
              ) : (
                // no trailer saved for this movie: search YouTube instead
                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} official trailer`)}`} target="_blank" rel="noreferrer" className={trailerClass}>{trailerLabel}</a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Storyline + cast, with a sticky info card */}
      <div className="page-x py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            <section>
              <SectionTitle>Storyline</SectionTitle>
              <p ref={reveal} className="reveal-up mt-4 max-w-3xl text-base leading-relaxed text-slate-300">{movie.overview}</p>
            </section>

            {movie.casts?.length > 0 && (
              <section>
                <SectionTitle>Cast</SectionTitle>
                <div className="stagger mt-7 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4">
                  {movie.casts.slice(0, 8).map((cast, index) => (
                    <div key={index} ref={reveal} className="reveal-up group flex flex-col items-center text-center">
                      <div className="h-24 w-24 overflow-hidden rounded-full border border-white/10 shadow-lg shadow-black/40 ring-offset-2 ring-offset-page transition-all duration-300 group-hover:scale-105 group-hover:ring-2 group-hover:ring-primary sm:h-28 sm:w-28">
                        {cast.profile_path ? (
                          <img src={getImageUrl(cast.profile_path)} alt={cast.name} loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <div aria-hidden="true" className={`flex h-full w-full items-center justify-center bg-gradient-to-br text-xl font-extrabold text-white sm:text-2xl ${avatarColors[index % avatarColors.length]}`}>
                            {initials(cast.name)}
                          </div>
                        )}
                      </div>
                      <h3 className="mt-3 text-sm font-bold transition-colors group-hover:text-primary">{cast.name}</h3>
                      {cast.role && <p className="mt-0.5 text-xs text-slate-400">{cast.role}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div ref={reveal} className="reveal-up sticky top-28 rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-xl shadow-black/30 backdrop-blur-md">
              <h3 className="text-lg font-bold text-primary">Movie Info</h3>
              <dl className="mt-5 divide-y divide-white/10 text-sm">
                {info.map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0">
                    <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>

      {/* Date and showtime here; seats and payment on the next page */}
      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="booking-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 bg-surface text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Quick Booking</p>
              <h3 id="booking-title" className="mt-1 text-xl font-bold">{movie.title}</h3>
            </div>
            <button onClick={() => dialogRef.current.close()} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer">
              <X size={20} />
            </button>
          </div>

          <p className="mt-5 mb-2 text-xs font-medium text-slate-400">Select Date</p>
          <div className="grid grid-cols-3 gap-2">
            {bookingDays().map((day) => (
              <button key={day.value} type="button" aria-pressed={booking.date === day.value} onClick={() => setBooking({ ...booking, date: day.value })} className={chip(booking.date === day.value)}>
                {day.label}
              </button>
            ))}
          </div>

          <p className="mt-5 mb-2 text-xs font-medium text-slate-400">Select Showtime</p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {times.map((t) => (
              <button key={t.time} type="button" aria-pressed={time === t.time} onClick={() => setBooking({ ...booking, time: t.time })} className={chip(time === t.time)}>
                {clock(t.time)}
              </button>
            ))}
          </div>

          <Link to={`/movies/${id}/${booking.date}?time=${time}`} className="btn-shimmer mt-6 block w-full rounded-full bg-primary py-3 text-center text-sm font-semibold transition hover:bg-primary-dull">
            Select Seats
          </Link>
        </div>
      </dialog>

      {movie.trailer && (
        <dialog
          ref={trailerRef}
          onClose={() => setTrailerOpen(false)}
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
          aria-label={`${movie.title} trailer`}
          className="m-auto w-[calc(100%-2rem)] max-w-4xl overflow-visible bg-transparent text-white backdrop:bg-black/85 backdrop:backdrop-blur-md"
        >
          <button onClick={() => trailerRef.current.close()} className="mb-3 ml-auto flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold transition hover:bg-primary cursor-pointer">
            Close <X size={16} />
          </button>
          <div className="aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
            {/* mounted only while open, so closing stops playback */}
            {trailerOpen && (
              <iframe
                src={`https://www.youtube.com/embed/${encodeURIComponent(movie.trailer)}?autoplay=1&rel=0`}
                title={`${movie.title} trailer`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            )}
          </div>
        </dialog>
      )}
    </div>
  );
};

export default MovieDetails;
