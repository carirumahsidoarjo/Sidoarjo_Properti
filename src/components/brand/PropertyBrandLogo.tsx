import React from 'react';

export function PropertyBrandLogo({
  size = 38,
  showTagline = false,
  lightOnDark = false,
}: {
  size?: number;
  showTagline?: boolean;
  lightOnDark?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/images/ndalem-prabu-logo.jpg"
        alt="Logo NDALEM PRABU PROPERTI"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-xl border border-[#E5DFD3] bg-white object-cover shadow-2xs"
      />
      <div className="leading-tight">
        <span
          className={`block text-sm font-bold tracking-tight ${
            lightOnDark ? 'text-white' : 'text-[#26211B]'
          }`}
        >
          NDALEM PRABU PROPERTI
        </span>
        {showTagline && (
          <span
            className={`block text-[10px] font-medium ${
              lightOnDark ? 'text-white/80' : 'text-[#7B7267]'
            }`}
          >
            Curated Homes & Land Inventory
          </span>
        )}
      </div>
    </div>
  );
}
