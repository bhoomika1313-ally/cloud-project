
export const CLOUD_CONFIG = {
  // Fixed system parameters
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,

  // Monthly billing
  billingDaysPerMonth: 30,
  billingHoursPerMonth: 720,

  // Additional charges
  storageRatePerGBMonth: 2,
  dataTransferOutRatePerGB: 5,

  // IaaS pricing
  iaas: [
    {
      name: "Small",
      vCPU: 2,
      memoryGB: 4,
      capacity: 100,
      ratePerHour: 4,
    },
    {
      name: "Medium",
      vCPU: 4,
      memoryGB: 8,
      capacity: 200,
      ratePerHour: 8,
    },
    {
      name: "Large",
      vCPU: 8,
      memoryGB: 16,
      capacity: 400,
      ratePerHour: 16,
    },
  ],

  // Reserved IaaS discount
  reservedDiscount: 0.40,

  // PaaS pricing
  paas: {
    capacity: 150,
    ratePerHour: 6,
  },

  // SaaS pricing
  saas: {
    ratePerUserMonth: 150,
  },

  // On-premise pricing
  onPrem: {
    serverCapacity: 400,
    purchaseCost: 240000,
    amortisationMonths: 36,
    monthlyUpkeep: 3000,
  },
} as const;
