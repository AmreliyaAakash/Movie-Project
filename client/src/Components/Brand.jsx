import logoIcon from '../assets/logo-icon.png';

// Logo mark + name shared by header, footer and mobile menu. The mark is the film reel cropped from logo.png.
// Stacks into two lines on phones to leave room for the buttons.
const Brand = () => (
  <span className="flex items-center gap-2 sm:gap-2.5">
    <img src={logoIcon} alt="" className="brand-mark h-9 w-9 shrink-0" />
    <span className="flex flex-col font-display text-base font-extrabold leading-tight tracking-tight text-white sm:flex-row sm:gap-1.5 sm:text-lg">
      Angel <span className="text-primary">CineWorld</span>
    </span>
  </span>
);

export default Brand;
