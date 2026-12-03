import React from 'react';
import { Flame, Sparkles, X } from 'lucide-react';
import { BoomNotification } from '../types/fitpro';

interface BoomPopupProps {
  notification: BoomNotification | null;
  onDismiss: () => void;
}

export const BoomPopup: React.FC<BoomPopupProps> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Progress milestone celebration"
      data-testid="boom-celebration-popup"
      className="fixed inset-0 z-70 bg-black/60 backdrop-blur-xs flex items-center justify-center p-5"
    >
      <div className="fitpro-pop-in relative w-full max-w-sm rounded-3xl bg-gradient-to-br from-[#E53935] to-[#B71C1C] text-white p-7 text-center shadow-2xl border-2 border-white/25 overflow-hidden">
        {/* Radiating Comic Burst Rings */}
        <span
          aria-hidden="true"
          className="fitpro-boom-ring absolute left-1/2 top-14 -translate-x-1/2 w-24 h-24 rounded-full border-4 border-white/35 pointer-events-none"
        />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close celebration popup"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 space-y-4">
          <div className="w-20 h-20 rounded-full bg-white text-[#E53935] flex items-center justify-center mx-auto shadow-lg">
            <Flame className="w-10 h-10 fill-current" />
          </div>

          <div className="space-y-1">
            <p className="inline-flex items-center gap-1 text-xs font-extrabold tracking-widest uppercase text-white/90">
              <Sparkles className="w-3.5 h-3.5" />
              <span>BOOM!</span>
            </p>
            <h2 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {notification.title}
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              {notification.subtitle}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 border border-white/25 py-3 px-4">
            <p className="font-athletic text-base font-extrabold text-white tabular-nums">
              {notification.highlight}
            </p>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full min-h-[48px] rounded-full bg-white hover:bg-white/95 text-[#E53935] font-bold text-sm shadow-md transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};
