import React from 'react';
import { Sparkles, ShieldCheck, MapPin, Phone, Truck, Tag } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  const announcements = [
    { icon: Truck, text: 'Free Insured Art Shipping Across India on All Orders' },
    { icon: Sparkles, text: '100% Certified 24K Gold Foil & Natural Mineral Pigments' },
    { icon: Tag, text: 'Special Inaugural Collector Offer: Use Code SEETAH10 for 10% Off' },
    { icon: ShieldCheck, text: 'Direct from Hereditary Master Ustads of Mewar & Tanjore' },
    { icon: MapPin, text: 'Private Atelier Appointments: Jubilee Hills, Hyderabad' },
  ];

  return (
    <div className="bg-[#01173C] text-white py-2 px-4 overflow-hidden text-[11px] font-medium tracking-wider relative z-50 shadow-xs border-b border-amber-600/30">
      <div className="animate-marquee whitespace-nowrap flex items-center gap-10">
        {[...announcements, ...announcements].map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div key={idx} className="inline-flex items-center gap-2 font-medium text-slate-100">
              <IconComponent className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{item.text}</span>
              <span className="text-amber-400/80 ml-6">✦</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
