import React from 'react';
import { Link } from "react-router-dom";
import { FaApple, FaGooglePlay, FaInstagram, FaXTwitter, FaYoutube } from "react-icons/fa6";
import Brand from "./Brand";
import { reveal } from "../Lib/reveal";

// shortcut: badges, social icons and the pages besides Home are not links yet, add them when the URLs exist
const stores = [
  { Icon: FaGooglePlay, top: <span className="uppercase tracking-wider">Get it on</span>, name: "Google Play" },
  { Icon: FaApple, top: "Download on the", name: "App Store" },
];
const socials = [
  { Icon: FaInstagram, label: "Instagram" },
  { Icon: FaXTwitter, label: "X (Twitter)" },
  { Icon: FaYoutube, label: "YouTube" },
];
const heading = "font-display text-sm font-semibold uppercase tracking-wider text-white";
const list = "mt-4 space-y-2.5 text-sm text-slate-400";

const Footer = () => {
  return (
    <footer className="mt-12 border-t border-white/10 bg-footer py-14">
      <div className="page-x">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div ref={reveal} className="reveal-up md:col-span-5">
            <Link to="/" className="inline-flex">
              <Brand />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Book tickets for the latest blockbusters, IMAX screenings, and special re-releases near you. Fast, seamless seat selection in seconds.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {stores.map(({ Icon, top, name }) => (
                <div key={name} className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 transition hover:border-white/30 hover:bg-white/10">
                  <Icon className="h-5 w-5 text-white" />
                  <div className="text-left leading-tight">
                    <div className="text-[10px] font-medium text-slate-400">{top}</div>
                    <div className="text-xs font-semibold text-white">{name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div ref={reveal} className="reveal-up md:col-span-3 md:col-start-7" style={{ "--reveal-delay": "100ms" }}>
            <h4 className={heading}>Company</h4>
            <ul className={list}>
              <li><Link to="/" className="transition hover:text-white">Home</Link></li>
              <li>About Us</li>
              <li>Contact Us</li>
              <li>Privacy Policy</li>
            </ul>
          </div>

          <div ref={reveal} className="reveal-up md:col-span-3" style={{ "--reveal-delay": "200ms" }}>
            <h4 className={heading}>Get in touch</h4>
            <ul className={list}>
              <li><a href="tel:+12025550190" className="transition hover:text-white">+1-202-555-0190</a></li>
              <li><a href="mailto:contact@angelcineworld.com" className="break-all transition hover:text-primary">contact@angelcineworld.com</a></li>
            </ul>
            <div className="mt-5 flex items-center gap-3">
              {socials.map(({ Icon, label }) => (
                <span key={label} role="img" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:border-primary/40 hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div ref={reveal} className="reveal-up mt-12 border-t border-white/10 pt-6 text-center text-xs text-slate-500" style={{ "--reveal-delay": "260ms" }}>
          Copyright {new Date().getFullYear()} &copy; Angel CineWorld. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
