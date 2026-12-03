import React, { useState } from 'react';
import {
  Activity,
  ChevronRight,
  Crown,
  Droplet,
  Globe,
  Heart,
  MessageSquare,
  Mic,
  Music,
  RefreshCw,
  RotateCcw,
  Share2,
  Sliders,
  Star,
  X,
} from 'lucide-react';
import { WORKOUT_TRACKS } from '../data/workoutMusic';
import { UserSettingsProfile, WorkoutPlayerSettings } from '../types/fitpro';

interface SettingsTabProps {
  profile: UserSettingsProfile;
  playerSettings: WorkoutPlayerSettings;
  onUpdateProfile: (next: UserSettingsProfile) => void;
  onUpdatePlayerSettings: (next: WorkoutPlayerSettings) => void;
  onRetakeOnboarding: () => void;
  onResetAllData: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  profile,
  playerSettings,
  onUpdateProfile,
  onUpdatePlayerSettings,
  onRetakeOnboarding,
  onResetAllData,
}) => {
  const [activeModal, setActiveModal] = useState<
    | null
    | 'premium'
    | 'workout_settings'
    | 'music'
    | 'general'
    | 'voice'
    | 'language'
    | 'rate'
    | 'feedback'
    | 'backup'
    | 'share'
  >(null);
  const [stars, setStars] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const shareText = 'I am training daily with FitPro Home Workout! Train Smart. Live Better.';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const copyViaExecCommand = (text: string): boolean => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'FitPro Home Workout', text: shareText });
        return;
      } catch {
        // User cancelled or share unsupported in embedded frame; fall through cleanly
      }
    }

    if (navigator.clipboard && typeof document !== 'undefined' && document.hasFocus()) {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('Share invite copied!');
        return;
      } catch {
        // Fall through to execCommand / modal fallback
      }
    }

    if (copyViaExecCommand(shareText)) {
      showToast('Share invite copied!');
      return;
    }

    setActiveModal('share');
  };

  return (
    <div className="pb-24 bg-[#F5F6FA] min-h-screen fitpro-tab-enter">
      <header className="sticky top-0 z-20 bg-white px-4 pt-3.5 pb-3 border-b border-[#F1F2F4]">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#111827] uppercase">
          SETTINGS
        </h1>
      </header>

      {toastMsg && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#111827] text-white px-4 py-2 text-xs font-bold shadow-lg">
          {toastMsg}
        </div>
      )}

      <div className="px-4 pt-4 space-y-4">
        {/* Backup & Restore + GO PREMIUM Block matching 00:44 */}
        <section className="rounded-2xl bg-white p-4 space-y-3">
          <button
            type="button"
            onClick={() => setActiveModal('backup')}
            className="w-full flex items-center justify-between text-left"
          >
            <div>
              <p className="text-[15px] font-bold text-[#111827]">Backup &amp; Restore</p>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Your progress is synced locally on device
              </p>
            </div>
            <RefreshCw className="w-4 h-4 text-[#E53935]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('premium')}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#E53935] to-[#C62828] text-white flex items-center justify-center gap-2 font-bold text-[15px] shadow-sm"
          >
            <Crown className="w-5 h-5 fill-white" />
            GO PREMIUM
          </button>
        </section>

        {/* Primary Settings List with Colorful Circular Icons matching 00:44 */}
        <div className="rounded-2xl bg-white divide-y divide-[#F3F4F6] overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveModal('workout_settings')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#22C55E] text-white flex items-center justify-center">
                <Droplet className="w-4 h-4 fill-white" />
              </span>
              Workout Settings
            </span>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('music')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#E53935] text-white flex items-center justify-center">
                <Music className="w-4 h-4" />
              </span>
              Workout Music Track
            </span>
            <span className="text-xs font-bold text-[#6B7280]">
              {WORKOUT_TRACKS.find((t) => t.id === playerSettings.selectedTrackId)?.title}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('general')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#3B82F6] text-white flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </span>
              General Settings
            </span>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('voice')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#F59E0B] text-white flex items-center justify-center">
                <Mic className="w-4 h-4" />
              </span>
              Voice Options (TTS)
            </span>
            <span className="text-xs font-bold text-[#6B7280]">
              {playerSettings.voiceEnabled ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('language')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#7C3AED] text-white flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </span>
              Language Options
            </span>
            <span className="text-xs font-bold text-[#6B7280]">{profile.language}</span>
          </button>

          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <span className="w-8 h-8 rounded-full bg-[#F3F4F6] text-[#111827] flex items-center justify-center">
                <Heart className="w-4 h-4 text-[#E53935]" />
              </span>
              Sync to Health Connect
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({
                  ...profile,
                  syncHealthConnect: !profile.syncHealthConnect,
                })
              }
              aria-label="Toggle Health Connect sync"
              className={`w-12 h-7 rounded-full transition p-1 ${
                profile.syncHealthConnect ? 'bg-[#E53935]' : 'bg-[#D1D5DB]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  profile.syncHealthConnect ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Secondary Actions List matching 00:45 */}
        <div className="rounded-2xl bg-white divide-y divide-[#F3F4F6] overflow-hidden">
          <button
            type="button"
            onClick={handleShare}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <Share2 className="w-5 h-5 text-[#6B7280]" /> Share with friends
            </span>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('rate')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <Star className="w-5 h-5 text-[#6B7280]" /> Rate us
            </span>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('feedback')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#111827]">
              <MessageSquare className="w-5 h-5 text-[#6B7280]" /> Feedback
            </span>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
          </button>

          <button
            type="button"
            onClick={onRetakeOnboarding}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left"
          >
            <span className="flex items-center gap-3.5 text-[15px] font-semibold text-[#E53935]">
              <RotateCcw className="w-5 h-5" /> Retake Personalized Plan Quiz
            </span>
            <ChevronRight className="w-4 h-4 text-[#E53935]" />
          </button>
        </div>
      </div>

      {/* MODALS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827] capitalize">
                {activeModal.replace('_', ' ')}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === 'workout_settings' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] p-3.5">
                  <span className="text-sm font-bold">Rest Duration</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlayerSettings({
                          ...playerSettings,
                          restSeconds: Math.max(5, playerSettings.restSeconds - 5),
                        })
                      }
                      className="w-8 h-8 rounded-full bg-white border font-bold"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold tabular-nums">
                      {playerSettings.restSeconds}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlayerSettings({
                          ...playerSettings,
                          restSeconds: Math.min(60, playerSettings.restSeconds + 5),
                        })
                      }
                      className="w-8 h-8 rounded-full bg-white border font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] p-3.5">
                  <span className="text-sm font-bold">Prep Countdown</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlayerSettings({
                          ...playerSettings,
                          prepSeconds: Math.max(5, playerSettings.prepSeconds - 5),
                        })
                      }
                      className="w-8 h-8 rounded-full bg-white border font-bold"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold tabular-nums">
                      {playerSettings.prepSeconds}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlayerSettings({
                          ...playerSettings,
                          prepSeconds: Math.min(30, playerSettings.prepSeconds + 5),
                        })
                      }
                      className="w-8 h-8 rounded-full bg-white border font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'music' && (
              <div className="space-y-2">
                {WORKOUT_TRACKS.map((t) => {
                  const active = playerSettings.selectedTrackId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onUpdatePlayerSettings({
                          ...playerSettings,
                          musicEnabled: true,
                          selectedTrackId: t.id,
                        });
                        showToast(`Selected ${t.title}`);
                      }}
                      className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 border text-left ${
                        active ? 'border-[#E53935] bg-[#FEF2F2]' : 'border-[#EAECEF] bg-white'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-[#111827]">{t.title}</p>
                        <p className="text-xs text-[#6B7280]">{t.mood}</p>
                      </div>
                      {active && <span className="text-xs font-bold text-[#E53935]">Active</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {activeModal === 'general' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] p-3.5">
                  <span className="text-sm font-bold">Weight Units</span>
                  <div className="flex gap-1.5">
                    {(['kg', 'lbs'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => onUpdateProfile({ ...profile, weightUnit: u })}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          profile.weightUnit === u ? 'bg-[#E53935] text-white' : 'bg-white'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] p-3.5">
                  <span className="text-sm font-bold">First Day of Week</span>
                  <div className="flex gap-1">
                    {(['SUNDAY', 'MONDAY'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onUpdateProfile({ ...profile, firstDayOfWeek: d })}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          profile.firstDayOfWeek === d ? 'bg-[#E53935] text-white' : 'bg-white'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'voice' && (
              <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] p-4">
                <span className="text-sm font-bold">Voice Guidance (TTS)</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePlayerSettings({
                      ...playerSettings,
                      voiceEnabled: !playerSettings.voiceEnabled,
                    })
                  }
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                    playerSettings.voiceEnabled
                      ? 'bg-[#E53935] text-white'
                      : 'bg-[#E5E7EB] text-[#111827]'
                  }`}
                >
                  {playerSettings.voiceEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            )}

            {activeModal === 'language' && (
              <div className="grid grid-cols-2 gap-2">
                {(['Default', 'Hinglish'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({ ...profile, language: lang });
                      setActiveModal(null);
                    }}
                    className={`py-3 rounded-2xl font-bold text-sm border ${
                      profile.language === lang
                        ? 'bg-[#E53935] text-white border-[#E53935]'
                        : 'bg-white border-[#EAECEF]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'rate' && (
              <div className="text-center space-y-4">
                <p className="text-sm text-[#6B7280]">Tap stars to rate FitPro Home Workout</p>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setStars(s)}>
                      <Star
                        className={`w-9 h-9 ${
                          s <= stars ? 'text-[#E53935] fill-[#E53935]' : 'text-[#D1D5DB]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    showToast(`Rated ${stars}/5 stars — thank you!`);
                  }}
                  className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm"
                >
                  SUBMIT RATING
                </button>
              </div>
            )}

            {activeModal === 'feedback' && (
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share feedback or request a workout feature..."
                  className="w-full rounded-2xl border border-[#EAECEF] p-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackText('');
                    setActiveModal(null);
                    showToast('Feedback received!');
                  }}
                  className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm"
                >
                  SEND FEEDBACK
                </button>
              </div>
            )}

            {activeModal === 'premium' && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#FEF2F2] p-4">
                  <p className="text-sm font-bold text-[#C62828]">
                    FitPro Red Membership Included
                  </p>
                  <p className="text-xs text-[#374151] mt-1">
                    All 28–30 Day Challenges, Exercise Guides, Anatomy Diagrams, and Custom Music Tracks are unlocked cleanly without ads.
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'backup' && (
              <div className="space-y-3">
                <p className="text-xs text-[#6B7280]">
                  Your workouts, weight logs, and custom settings automatically persist on this device.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setActiveModal(null);
                    showToast('App data reset to defaults.');
                  }}
                  className="w-full h-11 rounded-full bg-[#FEF2F2] text-[#E53935] font-bold text-sm"
                >
                  Reset Local History &amp; Data
                </button>
              </div>
            )}

            {activeModal === 'share' && (
              <div className="space-y-3">
                <p className="text-xs text-[#6B7280]">
                  Copy and send this invite message to your workout partner:
                </p>
                <input
                  type="text"
                  readOnly
                  value={shareText}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full rounded-2xl border border-[#EAECEF] bg-[#F5F6FA] px-3.5 py-2.5 text-xs font-bold text-[#111827]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full h-11 rounded-full bg-[#F3F4F6] text-[#111827] font-bold text-sm"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
