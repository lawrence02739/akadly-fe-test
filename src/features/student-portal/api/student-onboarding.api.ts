import { studentApi } from './student-api.client';

export interface StudentOnboardingState {
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  currentStep: number;
  completedAt?: string | null;
  agreements?: {
    termsAccepted: boolean;
    privacyAccepted: boolean;
    honorCodeAccepted: boolean;
    marketingOptIn: boolean;
  };
  profile?: {
    timezone?: string;
    learningGoal?: string;
    whatsappReminders?: boolean;
    smsReminders?: boolean;
    mobileNumber?: string;
    dailyEmailSummary?: boolean;
    learningDevice?: string;
    browserNotifications?: boolean;
  };
  billing?: {
    billingName?: string;
    receiptEmail?: string;
    streetAddress?: string;
    country?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    paymentMethod?: 'card' | 'upi' | 'apple_pay';
    cardLast4?: string;
    cardExpiry?: string;
  };
}

export interface StudentInviteInfo {
  valid: boolean;
  student: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    city: string;
    addressLine: string;
    state: string;
    pincode: string;
    courseId: string;
    courseTitle: string;
    planName: string;
    status: string;
    onboarding: StudentOnboardingState;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export async function verifyStudentInvite(
  token: string,
): Promise<StudentInviteInfo> {
  const res = await studentApi.get<{ data?: StudentInviteInfo } & StudentInviteInfo>(
    '/student/onboarding/invite',
    { params: { token } },
  );
  return res.data.data ?? res.data;
}

export async function claimStudentAccount(payload: {
  token: string;
  fullName?: string;
  password: string;
}) {
  type ClaimRes = {
    success: boolean;
    onboarding: StudentOnboardingState;
    user: Record<string, unknown>;
  };
  const res = await studentApi.post<{ data?: ClaimRes } & ClaimRes>(
    '/student/onboarding/claim',
    payload,
  );
  return res.data.data ?? res.data;
}

export async function getStudentOnboardingState() {
  type StateRes = {
    student: StudentInviteInfo['student'];
    onboarding: StudentOnboardingState;
    tenant: StudentInviteInfo['tenant'];
  };
  const res = await studentApi.get<{ data?: StateRes } & StateRes>(
    '/student/onboarding/state',
  );
  return res.data.data ?? res.data;
}

export async function saveStudentAgreement(payload: {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  honorCodeAccepted: boolean;
  marketingOptIn?: boolean;
}) {
  type AgreeRes = { success: boolean; onboarding: StudentOnboardingState };
  const res = await studentApi.patch<{ data?: AgreeRes } & AgreeRes>(
    '/student/onboarding/agreement',
    payload,
  );
  return res.data.data ?? res.data;
}

export async function saveStudentProfile(payload: {
  skip?: boolean;
  profile?: StudentOnboardingState['profile'];
  billing?: StudentOnboardingState['billing'];
}) {
  type ProfileRes = { success: boolean; onboarding: StudentOnboardingState };
  const res = await studentApi.patch<{ data?: ProfileRes } & ProfileRes>(
    '/student/onboarding/profile',
    payload,
  );
  return res.data.data ?? res.data;
}
