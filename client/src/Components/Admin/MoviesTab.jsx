import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Pencil, Star, Calendar, Clock, Search, LayoutGrid, List, Film, PlayCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getImageUrl, isReleased } from '../../Lib/utils';
import timeFormat from '../../Lib/TimeFormate';
import MovieForm from './MovieForm';

const SORTS = {
    newest: ['Newest', (a, b) => new Date(b.release_date) - new Date(a.release_date)],
    rating: ['Highest Rated', (a, b) => (b.vote_average || 0) - (a.vote_average || 0)],
    title: ['Title A–Z', (a, b) => a.title.localeCompare(b.title)],
    runtime: ['Runtime', (a, b) => b.runtime - a.runtime],
};

const statusOf = (movie) => isReleased(movie.release_date) ? 'Now Showing' : 'Upcoming';
const badge = {
    'Now Showing': 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    'Upcoming': 'border-sky-400/30 bg-sky-500/15 text-sky-300',
};
const genreNames = (movie) => movie.genres?.map(g => g.name).join(' | ') || '—';
const rating = (movie) => Number(movie.vote_average || 0).toFixed(1);
const releaseDate = (movie) => new Date(movie.release_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* editing: null (closed), {} (add) or a movie (edit) */
const MoviesTab = ({ editing, setEditing }) => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [status, setStatus] = useState('All');
    const [view, setView] = useState('grid');
    const [deleting, setDeleting] = useState(null);
    const deleteRef = useRef(null);

    const fetchMovies = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies`);
            const data = await res.json();
            if (res.ok) setMovies(data);
        } catch (error) {
            console.error("Error fetching movies:", error);
            toast.error("Failed to load movies");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, []);

    const askDelete = (movie) => {
        setDeleting(movie);
        deleteRef.current.showModal();
    };

    const confirmDelete = async () => {
        deleteRef.current.close();
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies/${deleting._id}`, { method: 'DELETE' });
            if (!res.ok) return toast.error("Failed to delete");
            toast.success("Movie deleted from Database");
            fetchMovies();
        } catch (error) {
            console.error(error);
            toast.error("Error deleting movie");
        }
    };

    const q = query.trim().toLowerCase();
    const shown = movies
        .filter(m => status === 'All' || statusOf(m) === status)
        .filter(m => !q || m.title.toLowerCase().includes(q) || genreNames(m).toLowerCase().includes(q))
        .sort(SORTS[sortBy][1]);

    const nowShowing = movies.filter(m => statusOf(m) === 'Now Showing').length;
    const average = movies.length ? movies.reduce((sum, m) => sum + Number(m.vote_average || 0), 0) / movies.length : 0;
    const kpis = [
        ['Total Movies', movies.length, Film, 'bg-white/5 text-slate-300'],
        ['Now Showing', nowShowing, PlayCircle, 'bg-emerald-500/10 text-emerald-400'],
        ['Upcoming', movies.length - nowShowing, Calendar, 'bg-sky-500/10 text-sky-400'],
        ['Avg. Rating', average.toFixed(1), Star, 'bg-primary/15 text-primary'],
    ];

    return (
        <div className="space-y-6">
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Catalog metrics">
                {kpis.map(([label, value, Icon, tint]) => (
                    <div key={label} className="rounded-2xl border border-white/10 bg-surface p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tint}`}><Icon size={16} /></span>
                        </div>
                        <p className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{value}</p>
                    </div>
                ))}
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-surface p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1 md:max-w-sm">
                        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            aria-label="Search movies"
                            placeholder="Search by title or genre..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-page py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary/60"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-xl border border-white/10 bg-page px-3 py-2.5 text-xs font-semibold outline-none">
                            {Object.entries(SORTS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                        <div className="inline-flex rounded-xl border border-white/10 bg-page p-1" role="group" aria-label="View mode">
                            {[['grid', 'Grid', LayoutGrid], ['table', 'Table', List]].map(([mode, label, Icon]) => (
                                <button key={mode} aria-pressed={view === mode} onClick={() => setView(mode)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${view === mode ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'}`}>
                                    <Icon size={14} />{label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-white/5 pt-3">
                    {['All', 'Now Showing', 'Upcoming'].map(option => (
                        <button key={option} aria-pressed={status === option} onClick={() => setStatus(option)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${status === option ? 'border-primary bg-primary text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'}`}>
                            {option}
                        </button>
                    ))}
                </div>
            </section>

            {loading ? (
                <div className="py-20 text-center text-slate-400">Loading movies...</div>
            ) : shown.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 bg-surface/60 py-16 text-center">
                    <p className="font-bold">No movies match your filters</p>
                    <button onClick={() => { setQuery(''); setStatus('All'); }} className="mt-4 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10">Reset Filters</button>
                </div>
            ) : view === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {shown.map(movie => (
                        <article key={movie._id} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-black/40">
                            <div className="on-dark relative aspect-video w-full overflow-hidden">
                                <img src={getImageUrl(movie.backdrop_path || movie.poster_path)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-black/25 to-black/35"></div>
                                <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${badge[statusOf(movie)]}`}>{statusOf(movie)}</span>
                                <div className="absolute right-3 top-3 flex gap-1.5">
                                    <button onClick={() => setEditing(movie)} aria-label={`Edit ${movie.title}`} title="Edit movie" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-slate-200 backdrop-blur-md transition hover:bg-white/20">
                                        <Pencil size={14} />
                                    </button>
                                    <button onClick={() => askDelete(movie)} aria-label={`Delete ${movie.title}`} title="Delete movie" className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/25 bg-black/60 text-red-400 backdrop-blur-md transition hover:bg-red-500 hover:text-white">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-base font-bold leading-snug transition-colors group-hover:text-primary">{movie.title}</h3>
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-xs font-bold"><Star size={12} className="fill-primary text-primary" />{rating(movie)}</span>
                                </div>
                                <p className="mt-1 mb-3 text-xs text-slate-400">{genreNames(movie)}</p>
                                <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-300">
                                    <span className="inline-flex items-center gap-1.5"><Calendar size={14} className="text-slate-500" />{releaseDate(movie)}</span>
                                    <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-slate-500" />{timeFormat(movie.runtime)}</span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-surface">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            <tr>{['Movie', 'Genre', 'Release Date', 'Runtime', 'Rating', 'Status', 'Actions'].map(h => <th key={h} className="px-4 py-3.5">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                            {shown.map(movie => (
                                <tr key={movie._id} className="hover:bg-white/[0.03]">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img src={getImageUrl(movie.backdrop_path || movie.poster_path)} alt="" className="h-10 w-16 shrink-0 rounded-lg object-cover" />
                                            <span className="text-sm font-bold text-white">{movie.title}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">{genreNames(movie)}</td>
                                    <td className="px-4 py-3">{releaseDate(movie)}</td>
                                    <td className="px-4 py-3">{timeFormat(movie.runtime)}</td>
                                    <td className="px-4 py-3 font-bold">{rating(movie)}</td>
                                    <td className="px-4 py-3"><span className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge[statusOf(movie)]}`}>{statusOf(movie)}</span></td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-1.5">
                                            <button onClick={() => setEditing(movie)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-semibold hover:bg-white/15">Edit</button>
                                            <button onClick={() => askDelete(movie)} className="rounded-lg border border-red-400/20 bg-red-500/10 px-2.5 py-1.5 font-semibold text-red-400 hover:bg-red-500 hover:text-white">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <dialog ref={deleteRef} aria-labelledby="delete-title" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 bg-surface text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm">
                <div className="p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-red-400"><Trash2 size={20} /></span>
                    <h2 id="delete-title" className="mt-4 text-lg font-bold">Delete Movie?</h2>
                    <p className="mt-1.5 text-sm text-slate-400">
                        Remove <span className="font-semibold text-white">{deleting?.title}</span> from the database? This cannot be undone.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button onClick={() => deleteRef.current.close()} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10">Cancel</button>
                        <button onClick={confirmDelete} className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold hover:bg-red-600">Delete Movie</button>
                    </div>
                </div>
            </dialog>

            {editing && (
                <MovieForm movie={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); fetchMovies(); }} />
            )}
        </div>
    );
};

export default MoviesTab;
