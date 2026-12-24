import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MoviesTab from '../Components/Admin/MoviesTab'
import UsersTab from '../Components/Admin/UsersTab'
import { Users, LayoutGrid, Film, Menu, X, LogOut, Plus } from 'lucide-react'
import Brand from '../Components/Brand'
import ThemeToggle from '../Components/ThemeToggle'

const TABS = [
    ['dashboard', 'Dashboard', LayoutGrid, 'Bookings and revenue at a glance'],
    ['movies', 'Movies', Film, 'Add, edit and remove the movie catalog'],
    ['users', 'Users', Users, 'Signed-up customers'],
];

const logoutUser = () => {
    toast.dismiss();
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminSessionExpiry');
    window.location.href = '/admin/login';
};

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({ totalBookings: 0, totalMovies: 0, revenue: 0 });
    const [bookings, setBookings] = useState([]);
    const [menuOpen, setMenuOpen] = useState(false);
    const [editing, setEditing] = useState(null); // movie form: null closed, {} add, movie edit
    const [, title, , subtitle] = TABS.find(([key]) => key === activeTab);

    useEffect(() => {
        if (activeTab === 'dashboard') {
            fetchStats();
            fetchBookings();
        }
    }, [activeTab]);

    // ---------------------------------------------------------
    // Session Inactivity Logic (Polling Method - Robust)
    // ---------------------------------------------------------
    const navigate = useNavigate();
    // Refs for state to avoid closure staleness in interval
    const stateRef = React.useRef({
        lastActivity: Date.now()
    });

    useEffect(() => {
        const TIMEOUT_MS = 1 * 60 * 1000; // 1 Minute Total

        // --- Audio Logic Removed ---

        // --- Polling Loop (Every 1s) ---
        const checkInactivity = setInterval(() => {
            const now = Date.now();
            const elapsed = now - stateRef.current.lastActivity;

            if (elapsed > TIMEOUT_MS) {
                logoutUser();
            }
        }, 1000);

        // --- Event Listeners ---
        const updateActivity = () => {
            stateRef.current.lastActivity = Date.now();
        };

        const events = ['mousemove', 'keypress', 'click', 'scroll'];
        events.forEach(event => document.addEventListener(event, updateActivity));

        return () => {
            clearInterval(checkInactivity);
            events.forEach(event => document.removeEventListener(event, updateActivity));
        };
    }, []);
    // ---------------------------------------------------------

    const fetchStats = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/stats`);
            const data = await res.json();
            setStats(data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    const fetchBookings = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/bookings`);
            const data = await res.json();
            setBookings(data);
        } catch (error) {
            console.error("Error fetching bookings:", error);
        }
    };

    const handleDeleteBooking = async (id) => {
        if (window.confirm("Are you sure you want to delete this old booking?")) {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/bookings/${id}`, {
                    method: 'DELETE',
                });
                if (res.ok) {
                    fetchBookings(); // Refresh list
                    fetchStats(); // Update stats
                } else {
                    console.error("Failed to delete booking");
                }
            } catch (error) {
                console.error("Error deleting booking:", error);
            }
        }
    };

    return (
        <div className="min-h-screen bg-page text-white">
            {menuOpen && <div onClick={() => setMenuOpen(false)} aria-hidden="true" className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden" />}

            {/* Sidebar: fixed on desktop, drawer below lg */}
            <aside aria-label="Admin navigation" className={`fixed left-0 top-0 z-50 flex h-dvh w-64 flex-col border-r border-white/10 bg-footer transition-[translate,visibility] duration-300 lg:visible lg:translate-x-0 ${menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
                    <Brand />
                    <button onClick={() => setMenuOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
                    {TABS.map(([key, label, Icon]) => (
                        <button
                            key={key}
                            onClick={() => { setActiveTab(key); setMenuOpen(false); }}
                            aria-current={activeTab === key ? 'page' : undefined}
                            className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${activeTab === key ? 'bg-primary/15 font-semibold text-white ring-1 ring-primary/25' : 'font-medium text-slate-400 hover:bg-white/5 hover:text-white'}`}
                        >
                            {activeTab === key && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" aria-hidden="true"></span>}
                            <Icon size={16} className={activeTab === key ? 'text-primary' : ''} />
                            {label}
                        </button>
                    ))}
                </nav>

                <div className="shrink-0 border-t border-white/10 p-4">
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface p-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-indigo-600 text-xs font-extrabold">VM</span>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold">Aakash Amreliya</p>
                            <p className="truncate text-[11px] text-slate-400">Admin</p>
                        </div>
                        <button onClick={logoutUser} title="Sign Out" aria-label="Sign Out" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-primary">
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 border-b border-white/10 bg-page/90 backdrop-blur-md">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-3">
                            <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-surface text-slate-300 lg:hidden">
                                <Menu size={20} />
                            </button>
                            <div className="min-w-0">
                                <h1 className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">{activeTab === 'movies' ? 'Manage Movies' : title}</h1>
                                <p className="truncate text-xs text-slate-400 sm:text-sm">{subtitle}</p>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                        <ThemeToggle />
                        {activeTab === 'movies' && (
                            <button onClick={() => setEditing({})} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3 sm:px-4 py-2.5 text-sm font-semibold shadow-lg shadow-primary/25 transition hover:bg-primary-dull active:scale-[0.98]">
                                <Plus size={16} />
                                <span className="hidden sm:inline">Add Movie</span>
                                <span className="sm:hidden">Add</span>
                            </button>
                        )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

                {activeTab === 'dashboard' && (
                    <>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-surface p-6 rounded-2xl border border-white/10">
                                <h3 className="text-gray-400 mb-2">Total Bookings</h3>
                                <p className="text-3xl font-bold">{stats.totalBookings}</p>
                            </div>
                            <div className="bg-surface p-6 rounded-2xl border border-white/10">
                                <h3 className="text-gray-400 mb-2">Total Movies</h3>
                                <p className="text-3xl font-bold">{stats.totalMovies}</p>
                            </div>
                            <div className="bg-surface p-6 rounded-2xl border border-white/10">
                                <h3 className="text-gray-400 mb-2">Revenue</h3>
                                <p className="text-3xl font-bold text-primary">₹{stats.revenue.toLocaleString()}</p>
                            </div>
                        </div>

                        {/* New UI: Recent Bookings Grid */}
                        <div className="mt-12">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="w-1 h-6 bg-primary rounded-full"></span>
                                Recent Bookings
                            </h3>

                            {bookings.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {bookings.map((booking) => (
                                        <div key={booking._id} className="bg-surface rounded-2xl border border-white/10 p-5 hover:border-primary/50 transition duration-300 group">
                                            <div className="flex justify-between items-start gap-2 mb-4">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition">
                                                        <Users size={20} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-white">{booking.user?.name || 'Guest User'}</p>
                                                        <p className="truncate text-xs text-gray-500">{booking.user?.email}</p>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-xs font-bold border ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                                    {booking.status}
                                                </span>
                                            </div>

                                            <div className="space-y-3 border-t border-white/10 pt-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-400 text-sm">Movie</span>
                                                    <span className="font-medium text-white">{booking.show?.movie?.title}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-400 text-sm">Time</span>
                                                    <span className="font-medium text-white flex items-center gap-1">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                                                        {booking.show?.showDateTime ? new Date(booking.show.showDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-start">
                                                    <span className="text-gray-400 text-sm">Seats</span>
                                                    <span className="font-mono text-sm text-primary text-right max-w-[150px] break-words">
                                                        {booking.bookedSeats?.join(', ')}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center pt-2">
                                                    <span className="text-gray-400 text-sm">Amount</span>
                                                    <span className="text-lg font-bold text-white">₹{booking.amount}</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-xs text-gray-600">
                                                <span>ID: {booking.transactionId?.slice(-6).toUpperCase()}</span>
                                                <span>{booking.show?.showDateTime ? new Date(booking.show.showDateTime).toLocaleDateString() : 'Today'}</span>
                                            </div>

                                            {/* Delete Button for Old Bookings (> 5 days) */}
                                            {booking.show?.showDateTime && (new Date() - new Date(booking.show.showDateTime) > 5 * 24 * 60 * 60 * 1000) && (
                                                <button
                                                    onClick={() => handleDeleteBooking(booking._id)}
                                                    className="w-full mt-3 bg-red-500/10 text-red-500 text-xs py-2 rounded border border-red-500/20 hover:bg-red-500/20 transition"
                                                >
                                                    Delete Old Booking
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-surface rounded-xl border border-dashed border-white/10 p-12 text-center">
                                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                                        <Users size={32} />
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1">No Bookings Yet</h3>
                                    <p className="text-gray-500 text-sm">There are no bookings scheduled for today.</p>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'movies' && <MoviesTab editing={editing} setEditing={setEditing} />}
                {activeTab === 'users' && <UsersTab />}
                </main>
            </div>
        </div>
    )
}

export default AdminDashboard
