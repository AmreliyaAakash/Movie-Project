import React from 'react';
import { assets } from "../assets/assets.js";
import { reveal } from "../Lib/reveal";
const Footer = () => {
  return (
    <footer className="bg-[#0B0E14] pt-14 pb-8 border-t border-white/10 mt-12">
      <div className="px-6 md:px-16 lg:px-24">
        <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          <div ref={reveal} className="reveal-up sm:col-span-2 lg:col-span-1 space-y-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <img src={assets.logo} alt="Angel CineWorld" className="w-48" />
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Lorem ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type.
            </p>
            <div className="flex gap-4">
              <div className="w-32 h-10 bg-white/5 rounded-xl border border-white/15 flex items-center justify-center text-xs text-slate-300 cursor-pointer transition hover:border-white/30 hover:bg-white/10">
                Google Play
              </div>
              <div className="w-32 h-10 bg-white/5 rounded-xl border border-white/15 flex items-center justify-center text-xs text-slate-300 cursor-pointer transition hover:border-white/30 hover:bg-white/10">
                App Store
              </div>
            </div>
          </div>

          <div className="hidden lg:block"></div>

          <div ref={reveal} className="reveal-up col-span-1">
            <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="transition hover:text-white cursor-pointer">Home</li>
              <li className="transition hover:text-white cursor-pointer">About Us</li>
              <li className="transition hover:text-white cursor-pointer">Contact Us</li>
              <li className="transition hover:text-white cursor-pointer">Privacy Policy</li>
            </ul>
          </div>

          <div ref={reveal} className="reveal-up col-span-1">
            <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Get in touch</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>+1-202-555-0190</li>
              <li>contact@quickshow.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-center">
          <p className="text-gray-600 text-xs">Copyright 2026 © Angel CineWord. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;




