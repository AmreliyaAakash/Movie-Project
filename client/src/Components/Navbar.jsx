import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets.js";
import { MenuIcon, SearchIcon, XIcon, TicketPlus, Home, Film, MapPin, Rocket, Heart } from "lucide-react";
import { IoStar } from "react-icons/io5";
import gsap from "gsap";
import { useClerk, UserButton, useUser } from "@clerk/react";
import { isReleased } from "../Lib/utils";

const menuItems = [
  ["Home", Home],
  ["Movies", Film],
  ["Theaters", MapPin],
  ["Releases", Rocket],
  ["Favorites", Heart],
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [allMovies, setAllMovies] = useState([]);

  const menuRef = useRef(null);
  const backdropRef = useRef(null);
  const linksRef = useRef([]);
  const tl = useRef(null);
  const isAnimating = useRef(false);

  // New Refs for Entrance Animation
  const navRef = useRef(null);
  const progressRef = useRef(null);
  const logoRef = useRef(null);
  const desktopMenuRef = useRef(null);
  const actionsRef = useRef(null);

  const navigate = useNavigate();
  const { user } = useUser();
  const { openSignIn } = useClerk();

  /* Active link class */
  const linkClass = ({ isActive }) =>
    `transition-all duration-300 ${isActive ? "text-primary" : "hover:text-primary"
    }`;

  /* Fetch Movies for Search */
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/movies`);
        if (res.ok) {
          const data = await res.json();
          setAllMovies(data);
        }
      } catch (error) {
        console.error("Failed to fetch movies for search");
      }
    };
    fetchMovies();
  }, []);

  /* Entrance Animation */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        [logoRef.current, desktopMenuRef.current, actionsRef.current],
        { y: -30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power4.out",
          stagger: 0.15,
          delay: 0.2,
          clearProps: "transform"
        }
      );
    }, navRef);

    return () => ctx.revert();
  }, []);

  /* Detect Scroll */
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* OPEN animation */
  useEffect(() => {
    if (!menuOpen) return;

    isAnimating.current = true;

    tl.current = gsap.timeline({
      onComplete: () => (isAnimating.current = false),
    });

    tl.current
      .fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 })
      .fromTo(menuRef.current, { x: "100%" }, { x: "0%", duration: 0.4, ease: "power3.out" }, 0)
      .fromTo(linksRef.current, { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: "power2.out" }, 0.15);
  }, [menuOpen]);

  /* CLOSE animation */
  const closeMenu = () => {
    if (isAnimating.current) return;

    isAnimating.current = true;

    tl.current
      .to(menuRef.current, { x: "100%", duration: 0.3, ease: "power3.in" })
      .to(backdropRef.current, { opacity: 0, duration: 0.3, onComplete: () => { setMenuOpen(false); isAnimating.current = false; } }, "<");
  };

  /* While the drawer is open: Escape closes it and the page behind does not scroll */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  /* Search Handlers */
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.length > 0 && allMovies.length > 0) {
      const filtered = allMovies.filter((movie) =>
        isReleased(movie.release_date) &&
        (movie.title.toLowerCase().includes(val.toLowerCase()) || String(movie.id) === val)
      );
      setSuggestions(filtered.slice(0, 5)); // Limit to 5
    } else {
      setSuggestions([]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      // Check if query exactly matches an ID
      const exactIdMatch = allMovies.find(m => String(m.id) === query && isReleased(m.release_date));

      if (exactIdMatch) {
        navigate(`/movies/${exactIdMatch._id}`);
      } else if (suggestions.length > 0) {
        navigate(`/movies/${suggestions[0]._id}`);
      }
      setShowSearch(false);
      setQuery("");
    }
  };

  const handleSuggestionClick = (id) => {
    navigate(`/movies/${id}`);
    setShowSearch(false);
    setQuery("");
  };

  /* Search Animation Effect - Inline */
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (showSearch && searchContainerRef.current) {
      gsap.fromTo(searchContainerRef.current,
        { width: 40, opacity: 0 },
        { width: "auto", opacity: 1, duration: 0.5, ease: "back.out(1.2)" }
      );
    }
  }, [showSearch]);

  return (
    <>
      <div
        ref={progressRef}
        style={{ transform: "scaleX(0)" }}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[55] h-[3px] w-full origin-left pointer-events-none bg-gradient-to-r from-primary to-[#FF758F] shadow-[0_0_12px_rgba(248,69,101,0.65)]"
      />
      <div
        ref={navRef}
        className={`
          fixed top-0 left-0 z-50 w-full
          flex items-center justify-between
          px-4 sm:px-6 md:px-16 lg:px-8 xl:px-24 py-4
          transition-all duration-500 ease-in-out
          border-b border-white/0
          ${scrolled ? "bg-[#09090B]/90 backdrop-blur-lg border-white/10 shadow-2xl shadow-black/50 py-2.5" : "bg-transparent py-5"}
        `}
      >
        {/* LOGO */}
        <div ref={logoRef} className="opacity-0 shrink-0">
          <NavLink to="/" end className="group block relative">
            <div className="absolute -inset-2 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <img src={assets.logo} alt="Logo" className="w-24 md:w-32 h-auto object-contain relative z-10 transition-transform duration-500 group-hover:scale-105 drop-shadow-lg" />
          </NavLink>
        </div>

        {/* DESKTOP MENU */}
        <div
          ref={desktopMenuRef}
          className="
            opacity-0 hidden lg:flex items-center gap-1 xl:gap-2
            p-1.5 rounded-full
            bg-black/45 border border-white/15
            backdrop-blur-md shadow-lg shadow-black/20
            hover:border-white/10 transition-colors duration-300
          "
        >
          {["Home", "Movies", "Theaters", "Releases", "Favorites"].map((item) => (
            <NavLink
              key={item}
              to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
              end={item === "Home"}
              className={({ isActive }) => `
                px-3 xl:px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-500 relative overflow-hidden group
                ${isActive ? "text-white bg-white/10 shadow-inner" : "text-gray-400 hover:text-white hover:bg-white/5"}
              `}
            >
              <span className="relative z-10">{item}</span>
            </NavLink>
          ))}
        </div>

        {/* ACTIONS */}
        <div ref={actionsRef} className="opacity-0 flex items-center gap-3 sm:gap-6">
          {showSearch ? (
            <div
              ref={searchContainerRef}
              className="flex items-center bg-[#15161c] sm:bg-white/5 backdrop-blur-md rounded-full px-3 py-2 sm:py-1.5 border border-white/10 absolute inset-x-4 top-full sm:relative sm:inset-x-auto sm:top-auto sm:w-64 shadow-2xl origin-right"
            >
              <SearchIcon size={16} className="text-primary min-w-[16px]" />
              <input
                autoFocus
                type="text"
                value={query}
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-sm text-white px-2 w-full placeholder-gray-500"
                onBlur={() => setTimeout(() => setShowSearch(false), 200)}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
              />
              <XIcon size={16} className="text-gray-400 cursor-pointer hover:text-white transition-colors min-w-[16px]" onClick={() => setShowSearch(false)} />

              {query.length > 0 && suggestions.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-full bg-[#1a1c29] border border-white/10 rounded-lg shadow-xl overflow-hidden z-20 animate-in slide-in-from-top-2 duration-300">
                  {suggestions.map((movie) => (
                    <div
                      key={movie._id}
                      onClick={() => handleSuggestionClick(movie._id)}
                      className="px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer truncate transition-colors flex items-center gap-2"
                    >
                      <img src={movie.poster_path} alt="" className="w-6 h-8 object-cover rounded" />
                      {movie.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowSearch(true)}
              className="flex items-center justify-center w-11 h-11 rounded-full bg-white/5 backdrop-blur-md hover:bg-white/10 hover:scale-110 active:scale-95 transition-all duration-300 border border-white/5 text-gray-300 hover:text-white group"
            >
              <SearchIcon size={20} className="group-hover:text-primary transition-colors" />
            </button>
          )}

          {!user ? (
            <button
              onClick={openSignIn}
              className="
                btn-shimmer whitespace-nowrap px-5 sm:px-7 py-2.5
                bg-primary hover:bg-primary-dull
                text-white text-sm font-bold rounded-full
                shadow-lg shadow-primary/25
                hover:shadow-primary/40
                hover:scale-105 active:scale-95
                transition-all duration-300
                border border-white/10
              "
            >
              Sign In
            </button>
          ) : (
            <div className="flex items-center gap-4">
              {/* User Button styling is handled by Clerk */}
              <UserButton>
                <UserButton.MenuItems>
                  <UserButton.Action label="My Bookings" labelIcon={<TicketPlus size={14} />} onClick={() => navigate('/my-bookings')} />
                </UserButton.MenuItems>
              </UserButton>
            </div>
          )}

          <button
            onClick={() => !isAnimating.current && setMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 text-white/80 hover:text-white transition hover:rotate-90 duration-300"
          >
            <MenuIcon size={28} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div ref={backdropRef} onClick={closeMenu} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          <aside
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute right-0 top-0 flex h-full w-72 max-w-[80vw] flex-col overflow-y-auto border-l border-white/10 bg-surface text-white shadow-2xl shadow-black/60"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <img src={assets.logo} alt="Angel CineWorld" className="w-24" />
              <button
                onClick={closeMenu}
                aria-label="Close menu"
                className="rounded-full bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <XIcon size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-3">
              {menuItems.map(([item, Icon], i) => (
                <NavLink
                  key={item}
                  ref={(el) => (linksRef.current[i] = el)}
                  to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                  end={item === "Home"}
                  onClick={closeMenu}
                  className={({ isActive }) => `
                    flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors
                    ${isActive ? "bg-primary/15 text-primary" : "text-slate-300 hover:bg-white/5 hover:text-white"}
                  `}
                >
                  <Icon size={20} />
                  {item}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;





