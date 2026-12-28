import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {
  claimStudentAccount,
  getStudentOnboardingState,
  saveStudentAgreement,
  saveStudentProfile,
  verifyStudentInvite,
  type StudentInviteInfo,
} from '../api/student-onboarding.api';

const STEPS = [
  { num: 1, label: 'Account' },
  { num: 2, label: 'Agreement' },
  { num: 3, label: 'Your profile' },
  { num: 4, label: 'Ready to learn' },
];

const COUNTRIES = ['United States', 'India', 'United Kingdom', 'Canada', 'Australia'];

export default function StudentOnboardingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [step, setStep] = useState<number>(1);
  const [orgName, setOrgName] = useState('Nsa Academy');
  const [courseTitle, setCourseTitle] = useState('');
  const [planName, setPlanName] = useState('');

  // Step 1: Account
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [authMode, setAuthMode] = useState<'password' | 'connected'>('password');
  const [password, setPassword] = useState('');

  // Step 2: Agreement
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [honorCodeAccepted, setHonorCodeAccepted] = useState(true);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  // Step 3: Profile + Reminders + Device + Billing
  const detectedTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles',
    [],
  );
  const [timezone, setTimezone] = useState(detectedTz);
  const [learningGoal, setLearningGoal] = useState('');
  const [whatsappReminders, setWhatsappReminders] = useState(false);
  const [smsReminders, setSmsReminders] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [dailyEmailSummary, setDailyEmailSummary] = useState(false);
  const [learningDevice, setLearningDevice] = useState('Laptop / Mobile');
  const [browserNotifications, setBrowserNotifications] = useState(false);

  // Billing details (patched from existing student data if present)
  const [billingName, setBillingName] = useState('');
  const [receiptEmail, setReceiptEmail] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [country, setCountry] = useState('United States');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'apple_pay'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const patchStudentData = (data: {
    student: StudentInviteInfo['student'];
    tenant: StudentInviteInfo['tenant'];
  }) => {
    const s = data.student;
    if (data.tenant?.name) setOrgName(data.tenant.name);
    setCourseTitle(s.courseTitle || '');
    setPlanName(s.planName || '');
    setFullName(s.fullName || '');
    setEmail(s.email || '');

    // Patch profile & billing if existing
    const p = s.onboarding?.profile;
    if (p?.timezone) setTimezone(p.timezone);
    if (p?.learningGoal) setLearningGoal(p.learningGoal);
    if (p?.whatsappReminders !== undefined) setWhatsappReminders(p.whatsappReminders);
    if (p?.smsReminders !== undefined) setSmsReminders(p.smsReminders);
    if (p?.mobileNumber || s.phone) setMobileNumber(p?.mobileNumber || s.phone || '');
    if (p?.dailyEmailSummary !== undefined) setDailyEmailSummary(p.dailyEmailSummary);
    if (p?.learningDevice) setLearningDevice(p.learningDevice);
    if (p?.browserNotifications !== undefined) setBrowserNotifications(p.browserNotifications);

    const b = s.onboarding?.billing;
    setBillingName(b?.billingName || s.fullName || '');
    setReceiptEmail(b?.receiptEmail || s.email || '');
    setStreetAddress(b?.streetAddress || s.addressLine || '');
    setCountry(b?.country || 'United States');
    setCity(b?.city || s.city || '');
    setStateVal(b?.state || s.state || '');
    setZipCode(b?.zipCode || s.pincode || '');
    if (b?.paymentMethod) setPaymentMethod(b.paymentMethod);
    if (b?.cardExpiry) setCardExpiry(b.cardExpiry);
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        setLoading(true);
        if (token) {
          const data = await verifyStudentInvite(token);
          if (!active) return;
          patchStudentData(data);
          if (data.student.onboarding?.status === 'COMPLETED') {
            navigate('/student', { replace: true });
            return;
          }
          setStep(data.student.onboarding?.currentStep || 1);
        } else {
          const data = await getStudentOnboardingState();
          if (!active) return;
          if (data.onboarding?.status === 'COMPLETED') {
            navigate('/student', { replace: true });
            return;
          }
          patchStudentData(data);
          setStep(Math.max(2, data.onboarding?.currentStep || 2));
        }
      } catch (err: unknown) {
        if (!active) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || 'This invitation link is invalid or has expired.';
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [token, navigate]);

  const firstName = fullName.trim().split(' ')[0] || 'there';

  const handleClaimAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 12) {
      setError('Password must be at least 12 characters, including a number or symbol.');
      return;
    }
    try {
      setSubmitting(true);
      const res = await claimStudentAccount({ token, fullName, password });
      localStorage.setItem('student_user', JSON.stringify(res.user));
      setStep(2);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to claim account.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!termsAccepted || !privacyAccepted || !honorCodeAccepted) {
      setError('Please accept all required learning agreements to continue.');
      return;
    }
    try {
      setSubmitting(true);
      await saveStudentAgreement({
        termsAccepted,
        privacyAccepted,
        honorCodeAccepted,
        marketingOptIn,
      });
      setStep(3);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to save agreements.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (skip = false) => {
    setError(null);
    try {
      setSubmitting(true);
      const digits = cardNumber.replace(/\D/g, '');
      await saveStudentProfile({
        skip,
        profile: skip
          ? undefined
          : {
              timezone,
              learningGoal,
              whatsappReminders,
              smsReminders,
              mobileNumber,
              dailyEmailSummary,
              learningDevice,
              browserNotifications,
            },
        billing: skip
          ? undefined
          : {
              billingName,
              receiptEmail,
              streetAddress,
              country,
              city,
              state: stateVal,
              zipCode,
              paymentMethod,
              cardLast4: digits.length >= 4 ? digits.slice(-4) : undefined,
              cardExpiry: cardExpiry || undefined,
            },
      });
      setStep(4);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to save profile.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-600">
        Loading your invitation...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col text-slate-900">
      {/* Top Bar */}
      <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 font-semibold text-slate-900">
          <div className="w-7 h-7 rounded-md bg-[#0B3B42] text-white flex items-center justify-center text-xs font-bold">
            {orgName.slice(0, 1).toUpperCase()}
          </div>
          <span>{orgName}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500">Need help?</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B3B42] text-white font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure setup
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between h-fit">
          <div>
            <span className="inline-block px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold tracking-wide uppercase mb-4">
              INVITED BY {orgName.toUpperCase()}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
              Your next chapter starts here.
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Welcome to {orgName}. Build practical skills, learn with your cohort, and turn curiosity into confidence.
            </p>

            {/* Stepper */}
            <nav className="space-y-4 my-6">
              {STEPS.map((s) => {
                const isDone = step > s.num;
                const isCurrent = step === s.num;
                return (
                  <div key={s.num} className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border ${
                        isDone
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : isCurrent
                            ? 'bg-amber-500 border-amber-500 text-white'
                            : 'bg-white border-slate-300 text-slate-500'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isCurrent ? 'text-slate-900 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {s.label}
                    </span>
                    {isCurrent && (
                      <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                        You are here
                      </span>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <p className="text-xs text-slate-500 italic border-t border-slate-100 pt-4">
            "We're glad you're here. Your instructors and TAs are with you every step of the way."
          </p>
        </aside>

        {/* Right Content Area */}
        <section className="lg:col-span-9">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* STEP 1: ACCOUNT */}
          {step === 1 && (
            <form
              onSubmit={handleClaimAccount}
              className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6"
            >
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Welcome, {firstName}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Your seat is ready. Claim your account to make it yours.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {planName || 'Cohort'}
                  </div>
                  <div className="text-base font-semibold text-slate-900 mt-0.5">
                    {courseTitle || 'Enrolled Course'}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                  Seat reserved
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B42]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Academy sign-in email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs font-medium">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Verified by your invitation. This account belongs to you.
                </p>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 p-1 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setAuthMode('password')}
                  className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${
                    authMode === 'password'
                      ? 'bg-[#0B3B42] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Use a password
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('connected')}
                  className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${
                    authMode === 'connected'
                      ? 'bg-[#0B3B42] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Use a connected account
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Create a permanent password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={12}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B42]"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Use at least 12 characters, including a number or symbol.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-lg bg-[#0B3B42] text-white text-sm font-medium hover:bg-[#092f35] disabled:opacity-60"
                >
                  {submitting ? 'Claiming...' : 'Claim account & continue →'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: AGREEMENT */}
          {step === 2 && (
            <form
              onSubmit={handleSaveAgreement}
              className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6"
            >
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  A good place to learn, together
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Every {orgName} learner starts with the same commitments. Please review and accept these before continuing.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    Learning agreements
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs font-medium">
                    Required
                  </span>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-[#0B3B42] focus:ring-[#0B3B42]"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      I accept the Terms of Service *
                    </div>
                    <div className="text-xs text-slate-500">
                      Standard learning-platform terms
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-[#0B3B42] focus:ring-[#0B3B42]"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      I acknowledge the Privacy Notice *
                    </div>
                    <div className="text-xs text-slate-500">
                      How your account, learning activity and course data are used.
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={honorCodeAccepted}
                    onChange={(e) => setHonorCodeAccepted(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-[#0B3B42] focus:ring-[#0B3B42]"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      I agree to the {orgName} Honor Code & Rules *
                    </div>
                    <div className="text-xs text-slate-500">
                      Submit original work, respect classmates, and follow assessment rules.
                    </div>
                  </div>
                </label>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 space-y-3">
                <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium">
                  Optional · Not required for access
                </span>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-[#0B3B42] focus:ring-[#0B3B42]"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      Send me {orgName} news and future course offers
                    </div>
                    <div className="text-xs text-slate-500">
                      Marketing only. Leave unchecked to keep your inbox focused on learning.
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Required agreements enable course access.
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-lg bg-[#0B3B42] text-white text-sm font-medium hover:bg-[#092f35] disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Agree & continue →'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: YOUR PROFILE + BILLING */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  A little about you, {firstName}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Just the essentials to personalize your course and billing profile.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left / Main column */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Your timezone
                      </label>
                      <input
                        type="text"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                      />
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Live sessions, deadlines and notification delivery will use this timezone.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        What would you like to achieve?
                      </label>
                      <textarea
                        rows={3}
                        value={learningGoal}
                        onChange={(e) => setLearningGoal(e.target.value)}
                        placeholder="Build a practical project that I can share in my portfolio."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  {/* Billing details (from screenshot) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      Billing details
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Billing name
                        </label>
                        <input
                          type="text"
                          value={billingName}
                          onChange={(e) => setBillingName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Receipt email
                        </label>
                        <input
                          type="email"
                          value={receiptEmail}
                          onChange={(e) => setReceiptEmail(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Street address
                      </label>
                      <input
                        type="text"
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        placeholder="1847 Cedar Street"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Country / region
                        </label>
                        <select
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="San Francisco"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          value={stateVal}
                          onChange={(e) => setStateVal(e.target.value)}
                          placeholder="California"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          ZIP code
                        </label>
                        <input
                          type="text"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          placeholder="94109"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment method (from screenshot) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      Payment method
                    </h2>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 ${
                          paymentMethod === 'card'
                            ? 'bg-[#0B3B42] text-white border-[#0B3B42]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        Credit or debit card
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 ${
                          paymentMethod === 'upi'
                            ? 'bg-[#0B3B42] text-white border-[#0B3B42]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <Wallet className="w-4 h-4" />
                        UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('apple_pay')}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 ${
                          paymentMethod === 'apple_pay'
                            ? 'bg-[#0B3B42] text-white border-[#0B3B42]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <Smartphone className="w-4 h-4" />
                        Apple Pay
                      </button>
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Card number
                          </label>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="•••• •••• •••• 4242"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Expiry date
                            </label>
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="08 / 29"
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Security code
                            </label>
                            <input
                              type="password"
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                              placeholder="•••"
                              maxLength={4}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-slate-500">
                      Your payment details are encrypted. {orgName} does not store your full card number.
                    </p>
                  </div>
                </div>

                {/* Right rail */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        Learning reminders
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        All off by default
                      </span>
                    </div>

                    <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={whatsappReminders}
                        onChange={(e) => setWhatsappReminders(e.target.checked)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <div>
                        <div className="font-medium text-slate-800">WhatsApp reminders</div>
                        <div className="text-xs text-slate-500">
                          Upcoming live sessions and assignment deadlines.
                        </div>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smsReminders}
                        onChange={(e) => setSmsReminders(e.target.checked)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <div>
                        <div className="font-medium text-slate-800">SMS reminders</div>
                        <div className="text-xs text-slate-500">
                          Short reminders for time-sensitive course updates.
                        </div>
                      </div>
                    </label>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Mobile number · only if you opt in
                      </label>
                      <input
                        type="tel"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="+1 Your mobile number"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dailyEmailSummary}
                        onChange={(e) => setDailyEmailSummary(e.target.checked)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <div>
                        <div className="font-medium text-slate-800">Daily email summary</div>
                        <div className="text-xs text-slate-500">
                          One digest at 8:00 AM in your timezone. No marketing.
                        </div>
                      </div>
                    </label>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <span className="text-sm font-semibold text-slate-900 block">
                      Your learning device
                    </span>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        I'll usually join live sessions on
                      </label>
                      <select
                        value={learningDevice}
                        onChange={(e) => setLearningDevice(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="Laptop / Mobile">Laptop / Mobile</option>
                        <option value="Laptop / Desktop">Laptop / Desktop</option>
                        <option value="Mobile / Tablet">Mobile / Tablet</option>
                      </select>
                    </div>
                    <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={browserNotifications}
                        onChange={(e) => setBrowserNotifications(e.target.checked)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <div>
                        <div className="font-medium text-slate-800">
                          Enable browser notifications on this device
                        </div>
                        <div className="text-xs text-slate-500">
                          Your browser will ask for permission only if you choose this.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSaveProfile(true)}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSaveProfile(false)}
                  className="px-6 py-2.5 rounded-lg bg-[#0B3B42] text-white text-sm font-medium hover:bg-[#092f35] disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save choices & continue →'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: READY TO LEARN */}
          {step === 4 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">
                You're ready to learn, {firstName}!
              </h1>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Your account, agreements, and profile for{' '}
                <span className="font-semibold text-slate-800">
                  {courseTitle || orgName}
                </span>{' '}
                are all set.
              </p>
              <button
                type="button"
                onClick={() => navigate('/student', { replace: true })}
                className="px-6 py-2.5 rounded-lg bg-[#0B3B42] text-white text-sm font-medium hover:bg-[#092f35]"
              >
                Go to my course →
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
