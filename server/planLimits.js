export const PLAN_LIMITS = {
  free: {
    references: 15,
    quotes: 150,
    storageBytes: 250 * 1024,
    ocrMonthly: 20,
  },
  pro: {
    references: 50,
    quotes: 500,
    storageBytes: 5 * 1024 * 1024,
    ocrMonthly: 200,
  },
  prenium: {
    references: 150,
    quotes: 1500,
    storageBytes: 5 * 1024 ** 3,
    ocrMonthly: 500,
  },
};

export const SUBSCRIPTION = {
  plan: 'free',
  status: 'active',
};

export const DATA = {
    ocrCount: 0,
    start: null,
  };
