import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Phone,
  RefreshCw,
  ShieldCheck,
  Store,
} from 'lucide-react';
import type { CustomerOtpRequestResponse, CustomerOtpVerifyResponse } from '../types';
import { requestCustomerOtp, verifyCustomerOtp } from '../utils/api';

interface CustomerAuthScreenProps {
  sessionNotice?: string | null;
  onAuthenticated: (result: CustomerOtpVerifyResponse) => void;
  onBackToHome: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CustomerAuthScreen({
  sessionNotice,
  onAuthenticated,
  onBackToHome,
}: CustomerAuthScreenProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [contactNumber, setContactNumber] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [challenge, setChallenge] = useState<CustomerOtpRequestResponse | null>(null);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = window.setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  function validateClientPhone(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed) {
      return 'Please enter your registered mobile number.';
    }
    if (!/^[+\d\s()-]+$/.test(trimmed)) {
      return 'Mobile number can only include digits, +, spaces, hyphens, or parentheses.';
    }
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return 'Please enter a valid mobile number (7 to 15 digits).';
    }
    return null;
  }

  async function handleRequestOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const validationError = validateClientPhone(contactNumber);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await requestCustomerOtp(contactNumber.trim());
      setChallenge(response);
      setOtpSecondsLeft(response.expiresInSeconds);
      setResendSecondsLeft(response.resendCooldownSeconds);
      setOtpInput('');
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendSecondsLeft > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      const response = await requestCustomerOtp(contactNumber.trim());
      setChallenge(response);
      setOtpSecondsLeft(response.expiresInSeconds);
      setResendSecondsLeft(response.resendCooldownSeconds);
      setOtpInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (otpSecondsLeft <= 0) {
      setError('This OTP has expired. Please request a new verification code.');
      return;
    }

    const cleanOtp = otpInput.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError('Please enter the 6-digit verification OTP.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await verifyCustomerOtp(contactNumber.trim(), cleanOtp);
      onAuthenticated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify OTP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleChangeNumber() {
    setStep('phone');
    setOtpInput('');
    setChallenge(null);
    setError(null);
    setOtpSecondsLeft(0);
    setResendSecondsLeft(0);
  }

  return (
    <div className="min-h-screen bg-[#F8F5EC]/55 flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between border-b border-[#D4AF37]/30 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[#064E3B] border border-[#D4AF37]/60 text-[#E6C767] flex items-center justify-center shrink-0">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-display text-xl font-bold tracking-[0.08em] text-[#033D30] whitespace-nowrap">
            MM MART
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-xs font-medium text-slate-600">
            Customer Portal
          </span>
          <button
            type="button"
            onClick={onBackToHome}
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#064E3B] hover:text-[#064E3B] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Homepage</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-md mx-auto my-auto py-10">
        <div className="border border-[#D4AF37]/40 rounded-xl bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#064E3B]">
              <ShieldCheck className="h-4 w-4 text-[#8C6D1F]" aria-hidden="true" />
              <span>Customer Self-Service Access</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#033D30] text-balance">
              {step === 'phone' ? 'Sign in to Your MM Mart Account' : 'Verify Mobile Number'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {step === 'phone'
                ? 'Enter the mobile number registered with MM Mart. We will send a one-time verification code to confirm your account.'
                : `Enter the 6-digit verification code sent to ${challenge?.maskedPhone ?? 'your registered number'}.`}
            </p>
          </div>

          {sessionNotice && !error && (
            <div
              role="status"
              className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {sessionNotice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handleRequestOtp} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="customer-mobile"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Registered Mobile Number
                </label>
                <div className="relative">
                  <Phone
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="customer-mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/15"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Matches your existing MM Mart customer record without creating duplicate accounts.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 px-4 rounded-lg bg-[#064E3B] border border-[#D4AF37]/60 text-white text-sm font-semibold hover:bg-[#033D30] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {submitting ? 'Sending Verification OTP...' : 'Send Verification OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5" noValidate>
              {challenge?.deliveryMode === 'demo' && challenge.demoOtp && (
                <div className="rounded-lg border border-[#D4AF37]/55 bg-[#F8F5EC] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#033D30]">
                      Demo OTP Mode
                    </span>
                    <span className="text-xs text-[#8C6D1F] font-medium">
                      Preview Verification
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-2xl font-bold tracking-[0.22em] text-[#033D30] tabular-nums">
                      {challenge.demoOtp}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpInput(challenge.demoOtp ?? '');
                        setError(null);
                      }}
                      className="h-9 px-3 rounded-md border border-[#064E3B]/25 bg-white text-xs font-semibold text-[#064E3B] hover:bg-[#064E3B] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      Fill Code
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Demo OTP is active for testing. Live SMS delivery activates once an SMS gateway is configured on the server.
                  </p>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="customer-otp"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    6-Digit Verification OTP
                  </label>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-mono tabular-nums font-medium ${
                      otpSecondsLeft <= 30 ? 'text-red-700' : 'text-slate-600'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {otpSecondsLeft > 0 ? formatCountdown(otpSecondsLeft) : 'Expired'}
                    </span>
                  </span>
                </div>
                <div className="relative">
                  <KeyRound
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="customer-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-base font-mono tracking-[0.28em] tabular-nums text-slate-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || otpSecondsLeft <= 0}
                className="w-full h-11 px-4 rounded-lg bg-[#064E3B] border border-[#D4AF37]/60 text-white text-sm font-semibold hover:bg-[#033D30] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <CheckCircle2 className="h-4 w-4 text-[#E6C767]" aria-hidden="true" />
                <span>{submitting ? 'Verifying OTP...' : 'Verify & Open Dashboard'}</span>
              </button>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={handleChangeNumber}
                  className="font-semibold text-slate-600 hover:text-[#033D30] transition-colors whitespace-nowrap"
                >
                  Change Mobile Number
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendSecondsLeft > 0 || resending}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B] hover:text-[#033D30] disabled:text-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>
                    {resending
                      ? 'Sending...'
                      : resendSecondsLeft > 0
                      ? `Resend in ${resendSecondsLeft}s`
                      : 'Resend OTP'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto text-center text-xs text-slate-500 pt-4 border-t border-[#D4AF37]/20">
        MM MART · A Unit of Mukesh Kirana &amp; MK Mart · Protected Customer Access
      </footer>
    </div>
  );
}
