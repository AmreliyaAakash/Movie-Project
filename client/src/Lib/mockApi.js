// In-browser stand-in for the backend. Remove its import in main.jsx to use the real server again.
// shortcut: data lives in this browser's localStorage and admin login is a demo only; use the server for real bookings.
import { dummyShowsData, dummyBookingData } from '../assets/assets';

const KEY = 'mockDb';
const ADMIN = { username: 'admin', password: 'admin', otp: '123456' };

const seed = () => ({
    movies: dummyShowsData.map((m) => ({ ...m, _id: String(m.id) })),
    bookings: dummyBookingData.map(({ show, ...b }) => ({
        ...b,
        show: { movie: show.movie, showDateTime: show.showDateTime },
        user: { name: 'Demo User', email: 'demo@example.com' },
        transactionId: `demo_${b._id}`,
        status: 'Confirmed',
    })),
    users: [{ id: 'demo', fullName: 'Demo User', email: 'demo@example.com', createdAt: Date.now(), lastSignInAt: Date.now() }],
});

const load = () => JSON.parse(localStorage.getItem(KEY)) || seed();
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const notFound = () => reply({ message: 'Not found' }, 404);

// the form sends some numbers as strings; the server's schema used to cast them
const toMovie = (body) => ({
    ...body,
    id: Number(body.id),
    runtime: Number(body.runtime),
    vote_average: Number(body.vote_average),
});

const toDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
});

async function handle(request, path, query) {
    const db = load();
    const { method } = request;
    const [area, a, b, c, d, e] = path.split('/').map(decodeURIComponent);
    const body = () => request.json();

    if (area === 'movies') {
        if (!a) {
            if (method === 'GET') return reply(db.movies);
            const movie = toMovie(await body());
            if (db.movies.some((m) => m.id === movie.id)) return reply({ details: 'A movie with this ID already exists' }, 500);
            movie._id = String(movie.id);
            db.movies.push(movie);
            save(db);
            return reply({ movie }, 201);
        }
        const index = db.movies.findIndex((m) => m._id === a || String(m.id) === a);
        if (index < 0) return notFound();
        const movie = db.movies[index];
        if (e === 'booked-seats') {
            const time = new Date(`${c}T${d}`).getTime();
            return reply(db.bookings
                .filter((x) => x.status === 'Confirmed' && x.show.movie.title === movie.title && new Date(x.show.showDateTime).getTime() === time)
                .flatMap((x) => x.bookedSeats));
        }
        if (method === 'PUT') db.movies[index] = { ...movie, ...toMovie(await body()) };
        if (method === 'DELETE') db.movies.splice(index, 1);
        if (method !== 'GET') save(db);
        return reply(method === 'GET' ? movie : { movie: db.movies[index] });
    }

    if (area === 'payment') {
        if (a === 'create-order') return reply({ mock: true });
        if (a === 'verify-payment') {
            const { razorpay_payment_id, bookingDetails: { movie, showDateTime, seats, amount, user } } = await body();
            db.bookings.unshift({
                _id: `bk${Date.now()}`,
                show: { movie, showDateTime },
                user: { name: user.fullName, email: user.email },
                amount,
                bookedSeats: seats,
                transactionId: razorpay_payment_id,
                status: 'Confirmed',
            });
            save(db);
            return reply({ success: true });
        }
        if (a === 'bookings') return reply(db.bookings.filter((x) => x.user.email === query.get('email')));
        if (a === 'cancel-booking') {
            const booking = db.bookings.find((x) => x._id === b);
            if (!booking) return notFound();
            Object.assign(booking, { status: 'Cancelled', cancelReason: (await body()).reason });
            save(db);
            return reply(booking);
        }
    }

    if (area === 'admin') {
        if (a === 'login') {
            const { username, password } = await body();
            return username === ADMIN.username && password === ADMIN.password
                ? reply({ success: true })
                : reply({ message: 'Invalid Credentials' }, 401);
        }
        if (a === 'verify-otp') {
            return (await body()).otp === ADMIN.otp ? reply({ success: true }) : reply({ message: 'Invalid OTP' }, 401);
        }
        if (a === 'stats') {
            return reply({
                totalBookings: db.bookings.length,
                totalMovies: db.movies.length,
                revenue: db.bookings.filter((x) => x.status === 'Confirmed').reduce((sum, x) => sum + x.amount, 0),
            });
        }
        if (a === 'bookings' || a === 'users') {
            if (method === 'DELETE') {
                db[a] = db[a].filter((x) => (x._id || x.id) !== b);
                save(db);
                return reply({});
            }
            return reply(db[a]);
        }
    }

    if (area === 'upload') {
        return reply({ imageUrl: await toDataUrl((await request.formData()).get('image')) });
    }

    return notFound();
}

const realFetch = window.fetch.bind(window);
// With VITE_API_BASE_URL unset (e.g. on Vercel) pages request "undefined/api/...", relative to the current page.
const apiOrigin = new URL(import.meta.env.VITE_API_BASE_URL || '/', window.location.origin).origin;

window.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const start = url.pathname.indexOf('/api/');
    if (start < 0 || ![apiOrigin, window.location.origin].includes(url.origin)) return realFetch(input, init);
    try {
        return await handle(request, url.pathname.slice(start + 5), url.searchParams);
    } catch (error) {
        console.error(error); // e.g. localStorage full after large image uploads
        return reply({ message: error.message, details: error.message }, 500);
    }
};
