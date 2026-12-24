import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getImageUrl } from '../../Lib/utils';

// TMDB Standard IDs for consistency
const GENRE_OPTIONS = [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 878, name: "Science Fiction" },
    { id: 14, name: "Fantasy" },
    { id: 27, name: "Horror" },
    { id: 9648, name: "Mystery" },
    { id: 10751, name: "Family" },
    { id: 35, name: "Comedy" },
    { id: 80, name: "Crime" },
    { id: 53, name: "Thriller" }
];

const field = "w-full rounded-xl border border-white/10 bg-page px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-primary/60";

const Label = ({ text, children }) => (
    <label className="block text-xs font-semibold text-slate-300">
        <span className="mb-1.5 block">{text}</span>
        {children}
    </label>
);

/* Add (movie = {}) or edit a movie. Mounted only while open, so state starts fresh each time. */
const MovieForm = ({ movie, onClose, onSaved }) => {
    const isEdit = Boolean(movie._id);
    const dialogRef = useRef(null);
    const [saving, setSaving] = useState(false);
    const [genres, setGenres] = useState(movie.genres || []);
    const [casts, setCasts] = useState(movie.casts || []);
    const [newCast, setNewCast] = useState({ name: "", profile_path: "" });
    const [form, setForm] = useState({
        id: movie.id ?? "",
        title: movie.title || "",
        tagline: movie.tagline || "",
        overview: movie.overview || "",
        poster_path: movie.poster_path || "",
        backdrop_path: movie.backdrop_path || "",
        // the input needs a time part; a midnight time is stripped again on save
        release_date: movie.release_date?.length === 10 ? `${movie.release_date}T00:00` : movie.release_date?.slice(0, 16) || "",
        runtime: movie.runtime ?? "",
        original_language: movie.original_language || "en",
        vote_average: movie.vote_average ?? "",
        budget: movie.budget || "",
        revenue: movie.revenue || "",
        price_normal: movie.prices?.normal ?? "",
        price_executive: movie.prices?.executive ?? "",
        price_premium: movie.prices?.premium ?? "",
    });

    useEffect(() => {
        if (!dialogRef.current.open) dialogRef.current.showModal();
    }, []);

    const bind = (name) => ({
        name,
        value: form[name],
        onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
        className: field,
    });

    const toggleGenre = (genre) =>
        setGenres(genres.some(g => g.id === genre.id) ? genres.filter(g => g.id !== genre.id) : [...genres, genre]);

    const upload = async (e, onUrl) => {
        const file = e.target.files[0];
        if (!file) return;
        const data = new FormData();
        data.append('image', file);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/upload`, { method: 'POST', body: data });
            if (!res.ok) return toast.error("Upload failed");
            onUrl((await res.json()).imageUrl);
            toast.success("Image uploaded!");
        } catch (error) {
            console.error(error);
            toast.error("Error uploading image");
        }
    };

    const addCast = () => {
        if (!newCast.name || !newCast.profile_path) return toast.error("Name and Image are required for cast");
        setCasts([...casts, newCast]);
        setNewCast({ name: "", profile_path: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.poster_path || !form.backdrop_path) return toast.error("Poster and backdrop images are required");
        const { price_normal, price_executive, price_premium, ...rest } = form;
        const payload = {
            ...rest,
            release_date: form.release_date.replace(/T00:00$/, ''),
            genres,
            casts,
            prices: {
                normal: Number(price_normal) || 100,
                executive: Number(price_executive) || 200,
                premium: Number(price_premium) || 300
            },
            budget: form.budget.toString().trim(),
            revenue: form.revenue.toString().trim()
        };

        setSaving(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies${isEdit ? `/${movie._id}` : ''}`, {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                toast.success(isEdit ? "Movie updated" : "Movie Added Successfully!");
                onSaved();
                return;
            }
            const error = await res.json().catch(() => ({}));
            toast.error(error.details || "Failed to save movie");
        } catch (error) {
            console.error(error);
            toast.error("Error saving movie");
        }
        setSaving(false);
    };

    const fileField = "w-full rounded-xl border border-white/10 bg-page p-2 text-xs text-slate-300";

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="movie-form-title"
            className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-surface text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
        >
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-primary">Catalog Editor</p>
                        <h2 id="movie-form-title" className="mt-1 text-xl font-bold">{isEdit ? "Edit Movie" : "Add Movie"}</h2>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Label text="Movie Title"><input {...bind('title')} required /></Label>
                    <Label text="Unique ID"><input {...bind('id')} type="number" placeholder="e.g. 101" required /></Label>
                </div>
                <Label text="Tagline"><input {...bind('tagline')} /></Label>
                <Label text="Storyline"><textarea {...bind('overview')} rows="3" required /></Label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[['poster_path', 'Poster Image'], ['backdrop_path', 'Backdrop Image']].map(([name, text]) => (
                        <Label key={name} text={text}>
                            <input type="file" accept="image/*" className={fileField} onChange={(e) => upload(e, (url) => setForm((f) => ({ ...f, [name]: url })))} />
                            {form[name] && <img src={getImageUrl(form[name])} alt="" className="mt-2 h-16 rounded-lg object-cover" />}
                        </Label>
                    ))}
                </div>

                <div>
                    <p className="mb-2 text-xs font-semibold text-slate-300">Genres</p>
                    <div className="flex flex-wrap gap-2">
                        {GENRE_OPTIONS.map(genre => {
                            const selected = genres.some(g => g.id === genre.id);
                            return (
                                <button
                                    key={genre.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => toggleGenre(genre)}
                                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${selected ? "border-primary bg-primary text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"}`}
                                >
                                    {genre.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Label text="Release Date"><input {...bind('release_date')} type="datetime-local" required /></Label>
                    <Label text="Runtime (min)"><input {...bind('runtime')} type="number" min="1" required /></Label>
                    <Label text="Rating (0–10)"><input {...bind('vote_average')} type="number" step="any" min="0" max="10" /></Label>
                    <Label text="Normal Price (₹)"><input {...bind('price_normal')} type="number" placeholder="100" /></Label>
                    <Label text="Executive Price (₹)"><input {...bind('price_executive')} type="number" placeholder="200" /></Label>
                    <Label text="Premium Price (₹)"><input {...bind('price_premium')} type="number" placeholder="300" /></Label>
                    <Label text="Language code"><input {...bind('original_language')} placeholder="en" required /></Label>
                    <Label text="Budget"><input {...bind('budget')} type="text" /></Label>
                    <Label text="Revenue"><input {...bind('revenue')} type="text" /></Label>
                </div>

                <div className="rounded-xl border border-white/10 p-4">
                    <p className="mb-3 text-xs font-semibold text-slate-300">Cast</p>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <input aria-label="Cast name" placeholder="Cast Name" value={newCast.name} onChange={(e) => setNewCast({ ...newCast, name: e.target.value })} className={field} />
                        <input aria-label="Cast photo" type="file" accept="image/*" className={fileField} onChange={(e) => upload(e, (url) => setNewCast((c) => ({ ...c, profile_path: url })))} />
                        <button type="button" onClick={addCast} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10">Add</button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {casts.map((cast, index) => (
                            <span key={index} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-2 text-xs">
                                {cast.profile_path && <img src={getImageUrl(cast.profile_path)} alt="" className="h-7 w-7 rounded-full object-cover" />}
                                {cast.name}
                                <button type="button" aria-label={`Remove ${cast.name}`} onClick={() => setCasts(casts.filter((_, i) => i !== index))} className="text-slate-400 hover:text-red-400">
                                    <X size={14} />
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={onClose} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10">Cancel</button>
                    <button type="submit" disabled={saving} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold shadow-lg shadow-primary/25 hover:bg-primary-dull disabled:opacity-50">
                        {saving ? "Saving…" : "Save Movie"}
                    </button>
                </div>
            </form>
        </dialog>
    );
};

export default MovieForm;
