import React from 'react';

// --- Ikon SVG Manual (Biar ringan & gak perlu import Lucide di tiap file) ---
const Icons = {
  UtensilsCrossed: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8V2L16 2zM7 2l5 5M2 8l5 5M2 22l5-5M22 22l-5-5" />
    </svg>
  ),
  ChefHat: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6ZM6 17h12" />
    </svg>
  ),
  Coffee: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M10 2v2M14 2v2M6 2v2" />
      <path d="M18 8a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8h12Z" />
      <path d="M6 8v9a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V8" />
      <path d="M19 12h1a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-2" />
    </svg>
  ),
  Soup: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z" />
      <path d="M7 21h10" />
      <path d="M12 6V3" />
      <path d="M8 6V4" />
      <path d="M16 6V4" />
    </svg>
  ),
  Utensils: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  )
};

export const BackgroundPattern = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Sultan Mode: Frosted Dawn Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-100 via-rose-100 to-sky-100 animate-gradient-slow"></div>

      {/* Watermark Pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>

      {/* Floating Icons (Optional - Low Opacity) */}
      <div className="absolute top-[10%] left-[8%] w-14 h-14 text-orange-300 opacity-20 transform -rotate-12">
        {Icons.Coffee}
      </div>
      <div className="absolute bottom-[15%] right-[5%] w-24 h-24 text-rose-300 opacity-10 transform rotate-12">
        {Icons.ChefHat}
      </div>
    </div>
  );
};

export default BackgroundPattern;