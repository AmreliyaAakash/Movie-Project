import { Sun, Moon } from 'lucide-react';

// Stateless: the theme lives on <html data-theme>, and CSS shows the matching icon, so every copy stays in sync.
const toggle = () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
};

const ThemeToggle = ({ className = '', label }) => (
  <button
    type="button"
    onClick={toggle}
    aria-label="Switch between light and dark theme"
    title="Light / dark theme"
    className={`flex h-10 items-center justify-center gap-3 rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer ${label ? 'px-4' : 'w-10 shrink-0'} ${className}`}
  >
    <Sun size={18} className="theme-sun" />
    <Moon size={18} className="theme-moon" />
    {label && <span className="text-sm font-medium">{label}</span>}
  </button>
);

export default ThemeToggle;
