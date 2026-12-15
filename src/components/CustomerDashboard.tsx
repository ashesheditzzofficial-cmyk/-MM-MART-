import { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Clock,
  Eye,
  EyeOff,
  LogOut,
  MessageSquare,
  Phone,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import type { ConsentStatus, CustomerPortalProfile } from '../types';
import { formatDateTime } from '../utils/excelExport';

interface CustomerDashboardProps {
  profile: CustomerPortalProfile;
  idleSecondsLeft: number;
  staticHostMode: boolean;
  onUpdatePreference: (consent: ConsentStatus) => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToHome: () => void;
}

function formatIdleTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CustomerDashboard({
  profile,
  idleSecondsLeft,
  staticHostMode,
  onUpdatePreference,
  onSignOut,
  onBackToHome,
}: CustomerDashboardProps) {
  const [revealPhone, setRevealPhone] = useState(false);
  const [updatingPref, setUpdatingPref] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  const displayName = profile.fullName.trim() || 'Valued MM Mart Customer';
  const hasWhatsappConsent = profile.whatsappConsent === 'yes' && !profile.isSuppressed;

  async function handleToggleWhatsapp(nextConsent: ConsentStatus) {
    if (updatingPref) return;
    setUpdatingPref(true);
    setStatusNote(null);
    setErrorNote(null);
    try {
      await onUpdatePreference(nextConsent);
      setStatusNote(
        nextConsent === 'yes'
          ? 'You are subscribed to MM Mart WhatsApp store offers and updates.'
          : 'You have opted out of MM Mart WhatsApp promotional messages.'
      );
    } catch (err) {
      setErrorNote(
        err instanceof Error ? err.message : 'Unable to update your WhatsApp preference.'
      );
    } finally {
      setUpdatingPref(false);
    }
  }

  async function handleLogoutClick() {
    if (signingOut) return;
    setSigningOut(true);
    await onSignOut();
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#D4AF37]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-[#064E3B] border border-[#D4AF37]/60 text-[#E6C767] flex items-center justify-center shrink-0">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-display text-xl font-bold tracking-[0.08em] text-[#033D30] whitespace-nowrap">
              MM MART
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-500 mr-2">
              <Clock className="h-3.5 w-3.5 text-[#8C6D1F]" aria-hidden="true" />
              <span>Auto-lock {formatIdleTimer(idleSecondsLeft)}</span>
            </span>

            <button
              type="button"
              onClick={onBackToHome}
              className="h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#064E3B] hover:text-[#064E3B] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Homepage</span>
            </button>

            <button
              type="button"
              onClick={handleLogoutClick}
              disabled={signingOut}
              className="h-10 px-4 rounded-lg bg-[#064E3B] border border-[#D4AF37]/60 text-white text-xs font-semibold hover:bg-[#033D30] disabled:opacity-60 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5 text-[#E6C767]" aria-hidden="true" />
              <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-[#F2F7F4] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Welcome Header */}
          <section className="rounded-xl border border-[#D4AF37]/55 bg-[#033D30] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 text-white">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E6C767] font-semibold">
                <span>Customer Portal</span>
                <span aria-hidden="true">·</span>
                <span>Verified Member Account</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-white">
                  {profile.customerCode}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                Welcome, {displayName}
              </h1>
              <p className="text-sm text-[#F8F5EC]/90 leading-relaxed max-w-2xl">
                You are viewing your private MM Mart customer record. Only your verified account details are accessible in this session.
              </p>
            </div>

            <div className="shrink-0 rounded-xl bg-[#022B22] border border-[#D4AF37]/75 px-5 py-4 text-white space-y-1 min-w-[200px]">
              <p className="text-xs text-[#E6C767] font-medium">MM Mart Member ID</p>
              <p className="font-mono text-2xl font-bold tracking-wider tabular-nums text-white">
                {profile.customerCode}
              </p>
            </div>
          </section>

          {statusNote && (
            <div
              role="status"
              className="rounded-lg border border-[#064E3B]/25 bg-[#F8F5EC] px-4 py-3 text-sm text-[#033D30]"
            >
              {statusNote}
            </div>
          )}

          {errorNote && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {errorNote}
            </div>
          )}

          {/* 4-Column Account Summary Strip */}
          <section aria-label="Account summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Customer ID</span>
                <UserCheck className="h-4 w-4 text-[#064E3B]" aria-hidden="true" />
              </div>
              <p className="font-mono text-lg font-bold text-[#033D30] tabular-nums">
                {profile.customerCode}
              </p>
              <p className="text-xs text-slate-500">Locked store identifier</p>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Registered Mobile</span>
                <Phone className="h-4 w-4 text-[#064E3B]" aria-hidden="true" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-base font-semibold text-slate-900 tabular-nums truncate">
                  {revealPhone ? profile.contactNumber : profile.maskedContactNumber}
                </p>
                <button
                  type="button"
                  onClick={() => setRevealPhone((prev) => !prev)}
                  aria-label={revealPhone ? 'Mask mobile number' : 'Show full mobile number'}
                  className="text-xs font-semibold text-[#064E3B] hover:text-[#033D30] inline-flex items-center gap-1 shrink-0"
                >
                  {revealPhone ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{revealPhone ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-500">OTP verified login</p>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>WhatsApp Updates</span>
                <MessageSquare className="h-4 w-4 text-[#064E3B]" aria-hidden="true" />
              </div>
              <p
                className={`text-lg font-bold ${
                  hasWhatsappConsent ? 'text-[#064E3B]' : 'text-slate-700'
                }`}
              >
                {hasWhatsappConsent ? 'Subscribed' : 'Opted Out'}
              </p>
              <p className="text-xs text-slate-500">
                {hasWhatsappConsent ? 'Receives store offers' : 'Promotions paused'}
              </p>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Member Since</span>
                <CalendarCheck className="h-4 w-4 text-[#064E3B]" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-slate-900 tabular-nums">
                {formatDateTime(profile.createdAt)}
              </p>
              <p className="text-xs text-slate-500">Original MM Mart record</p>
            </div>
          </section>

          {/* Detailed Account Information & Self-Service Preferences */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 rounded-xl border border-[#D4AF37]/35 bg-white p-6 sm:p-7 space-y-5">
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#033D30]">
                    Personal Account Details
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Verified information linked to your registered MM Mart mobile number.
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#064E3B] shrink-0" aria-hidden="true" />
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg border border-slate-200 bg-[#F8F5EC]/50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Full Name</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {profile.fullName.trim() || 'Not specified'}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8F5EC]/50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Membership Code</dt>
                  <dd className="mt-1 font-mono font-semibold text-[#033D30] tabular-nums">
                    {profile.customerCode}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8F5EC]/50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Registered Mobile</dt>
                  <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                    {revealPhone ? profile.contactNumber : profile.maskedContactNumber}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8F5EC]/50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Last Record Update</dt>
                  <dd className="mt-1 text-xs font-medium text-slate-800 tabular-nums">
                    {formatDateTime(profile.updatedAt)}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                To update your registered name or transfer your mobile number, please visit the MM Mart store desk so ownership can be verified in person.
              </p>
            </section>

            <section className="lg:col-span-5 rounded-xl border border-[#D4AF37]/35 bg-white p-6 sm:p-7 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="font-display text-2xl font-bold text-[#033D30]">
                  Communication &amp; Privacy
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage your own MM Mart WhatsApp store update preference.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-800">
                    WhatsApp Store Offers
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      hasWhatsappConsent ? 'text-[#064E3B]' : 'text-slate-600'
                    }`}
                  >
                    {hasWhatsappConsent ? 'Active' : 'Opted Out'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#F8F5EC] border border-[#D4AF37]/25">
                  <button
                    type="button"
                    disabled={updatingPref}
                    onClick={() => handleToggleWhatsapp('yes')}
                    className={`h-9 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      hasWhatsappConsent
                        ? 'bg-[#064E3B] text-white shadow-xs'
                        : 'text-slate-700 hover:text-[#033D30]'
                    }`}
                  >
                    Subscribe
                  </button>
                  <button
                    type="button"
                    disabled={updatingPref}
                    onClick={() => handleToggleWhatsapp('no')}
                    className={`h-9 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      !hasWhatsappConsent
                        ? 'bg-[#064E3B] text-white shadow-xs'
                        : 'text-slate-700 hover:text-[#033D30]'
                    }`}
                  >
                    Opt Out
                  </button>
                </div>

                {profile.marketingConsentDate && hasWhatsappConsent && (
                  <p className="text-xs text-slate-500 tabular-nums">
                    Subscribed on {formatDateTime(profile.marketingConsentDate)}
                  </p>
                )}
                {profile.marketingOptOutDate && !hasWhatsappConsent && (
                  <p className="text-xs text-slate-500 tabular-nums">
                    Opted out on {formatDateTime(profile.marketingOptOutDate)}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600 leading-relaxed">
                <p className="font-semibold text-[#033D30]">Session Protection Active</p>
                <p>
                  {staticHostMode
                    ? 'Running in browser demo mode. Inactive sessions expire automatically after 15 minutes.'
                    : 'Your session is isolated to your customer ID and automatically expires after 15 minutes of inactivity.'}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="bg-[#022B22] text-[#F8F5EC] py-6 px-4 sm:px-6 lg:px-8 border-t border-[#D4AF37]/30">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
          <span className="font-display text-base font-semibold tracking-wider text-[#E6C767]">
            MM MART · Customer Portal
          </span>
          <span className="text-[#F8F5EC]/75">
            A Unit of Mukesh Kirana &amp; MK Mart · Smart Shopping, Better Savings.
          </span>
        </div>
      </footer>
    </div>
  );
}
