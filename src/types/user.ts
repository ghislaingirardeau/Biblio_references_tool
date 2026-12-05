export type Plan = 'free' | 'pro' | 'premium';

export type UserState = {
  apiUsage: { ocrCount: number; start: number };
  subscription: { plan: string; status: string };
} & Record<Plan, { ocrMonthly: number; quotes: number; references: number; storageBytes: number }>;
