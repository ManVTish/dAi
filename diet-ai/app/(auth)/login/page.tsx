'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';

// Normalise to E.164 format: +[country code][number], no spaces/dashes
function normalisePhone(raw: string): string {
  const stripped = raw.replace(/[\s\-().]/g, '');
  if (stripped.startsWith('+')) return stripped;
  // Default to +91 (India) if no country code
  if (stripped.startsWith('0')) return '+91' + stripped.slice(1);
  return '+91' + stripped;
}

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) router.push('/dashboard');
  }, [user, loading, router]);

  // Resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const setupRecaptcha = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    }
    return recaptchaRef.current;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const normalised = normalisePhone(phone);
    if (normalised.length < 10) return setError('Enter a valid phone number.');
    setSending(true);
    try {
      const verifier = setupRecaptcha();
      const result = await signInWithPhoneNumber(auth, normalised, verifier);
      confirmationRef.current = result;
      setStep('otp');
      setCooldown(60);
    } catch (err: unknown) {
      console.error('OTP send error:', err);
      const code = (err as { code?: string })?.code ?? '';
      const msg = err instanceof Error ? err.message : '';
      if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
        setError('Phone sign-in is not enabled. Enable it in Firebase Console → Authentication → Sign-in methods → Phone.');
      } else if (code === 'auth/invalid-phone-number' || msg.includes('invalid-phone-number')) {
        setError('Invalid phone number. Use format: +91 9876543210');
      } else if (code === 'auth/too-many-requests' || msg.includes('too-many-requests')) {
        setError('Too many attempts. Wait a few minutes and try again.');
      } else if (code === 'auth/captcha-check-failed' || msg.includes('captcha')) {
        setError('reCAPTCHA check failed. Refresh the page and try again.');
      } else {
        setError(`Error (${code || 'unknown'}): ${msg || 'Could not send OTP. Check browser console for details.'}`);
      }
      recaptchaRef.current = null;
    } finally {
      setSending(false);
    }
  };

  const handleResend = async () => {
    recaptchaRef.current = null;
    confirmationRef.current = null;
    setOtp('');
    setError('');
    setStep('phone');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.length < 6) return setError('Enter the 6-digit code.');
    setVerifying(true);
    try {
      await confirmationRef.current!.confirm(otp);
      router.push('/dashboard');
    } catch {
      setError('Incorrect code. Try again or request a new one.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return null;

  return (
    <main className="min-h-screen bg-[#0D0D0F] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <Link href="/" className="text-green-400 font-bold text-xl">DietAI</Link>
          <h2 className="text-2xl font-bold text-white mt-4">
            {step === 'phone' ? 'Enter your phone number' : 'Verify your number'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {step === 'phone'
              ? 'New or returning — we\'ll send a one-time code'
              : `Code sent to ${normalisePhone(phone)}`}
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                autoFocus
                className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors text-lg"
              />
              <p className="text-gray-600 text-xs mt-1.5">Include country code (e.g. +91 for India). Spaces are fine.</p>
            </div>
            {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
            <div id="recaptcha-container" />
            <button
              type="submit"
              disabled={sending}
              className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition-colors"
            >
              {sending ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                  Sending…
                </span>
              ) : 'Send Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">6-Digit Code</label>
              <input
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                autoFocus
                inputMode="numeric"
                maxLength={6}
                className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors text-center text-2xl tracking-[0.5em]"
              />
            </div>
            {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
            <button
              type="submit"
              disabled={verifying || otp.length < 6}
              className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition-colors"
            >
              {verifying ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                  Verifying…
                </span>
              ) : 'Continue'}
            </button>
            <div className="flex justify-between text-sm">
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0}
                className="text-gray-500 hover:text-gray-300 disabled:text-gray-700 transition-colors"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
              </button>
              <button
                type="button"
                onClick={() => { setStep('phone'); setError(''); recaptchaRef.current = null; }}
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                Change number
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
