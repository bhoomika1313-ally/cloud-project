
import { CLOUD_CONFIG } from "@/lib/config";

type Workload = {
  users: number;
  storage: number;
  dataOut: number;
  traffic: number[];
  osControl: boolean;
  campusData: boolean;
};

function calculateInstances(
  traffic: number[],
  capacity: number
) {
  return traffic.map((requests) =>
    Math.max(
      CLOUD_CONFIG.minimumInstances,
      Math.ceil(
        requests / (capacity * CLOUD_CONFIG.targetUtilisation)
      )
    )
  );
}

function calculateCosts(workload: Workload) {
  const config = CLOUD_CONFIG;

  const storageCost =
    workload.storage * config.storageRatePerGBMonth;

  const transferCost =
    workload.dataOut * config.dataTransferOutRatePerGB;

  const peakTraffic = Math.max(...workload.traffic);

  const options = [];

  // 1. On-demand IaaS
  for (const vm of config.iaas) {
    const hourlyInstances = calculateInstances(
      workload.traffic,
      vm.capacity
    );

    const instanceHours = hourlyInstances.reduce(
      (total, count) => total + count,
      0
    );

    const computeCost =
      instanceHours *
      vm.ratePerHour *
      config.billingDaysPerMonth;

    options.push({
      name: `On-demand IaaS ${vm.name}`,
      model: "IaaS",
      compute: computeCost,
      storage: storageCost,
      transfer: transferCost,
      total: computeCost + storageCost + transferCost,
    });
  }

  // 2. Reserved IaaS
  for (const vm of config.iaas) {
    const peakInstances = Math.max(
      config.minimumInstances,
      Math.ceil(
        peakTraffic /
          (vm.capacity * config.targetUtilisation)
      )
    );

    const computeCost =
      peakInstances *
      vm.ratePerHour *
      config.billingHoursPerMonth *
      (1 - config.reservedDiscount);

    options.push({
      name: `Reserved IaaS ${vm.name}`,
      model: "IaaS",
      compute: computeCost,
      storage: storageCost,
      transfer: transferCost,
      total: computeCost + storageCost + transferCost,
    });
  }

  // 3. PaaS
  const paasInstances = calculateInstances(
    workload.traffic,
    config.paas.capacity
  );

  const paasInstanceHours = paasInstances.reduce(
    (total, count) => total + count,
    0
  );

  const paasCompute =
    paasInstanceHours *
    config.paas.ratePerHour *
    config.billingDaysPerMonth;

  options.push({
    name: "PaaS",
    model: "PaaS",
    compute: paasCompute,
    storage: storageCost,
    transfer: transferCost,
    total: paasCompute + storageCost + transferCost,
  });

  // 4. SaaS
  const saasCompute =
    workload.users * config.saas.ratePerUserMonth;

  options.push({
    name: "SaaS",
    model: "SaaS",
    compute: saasCompute,
    storage: storageCost,
    transfer: transferCost,
    total: saasCompute + storageCost + transferCost,
  });

  // 5. On-premise
  const onPremInstances = Math.max(
    config.minimumInstances,
    Math.ceil(
      peakTraffic /
        (config.onPrem.serverCapacity *
          config.targetUtilisation)
    )
  );

  const onPremCompute =
    onPremInstances *
    (
      config.onPrem.purchaseCost /
        config.onPrem.amortisationMonths +
      config.onPrem.monthlyUpkeep
    );

  options.push({
    name: "On-premise",
    model: "On-premise",
    compute: onPremCompute,
    storage: storageCost,
    transfer: transferCost,
    total: onPremCompute + storageCost + transferCost,
  });

  options.sort((a, b) => a.total - b.total);

  return options;
}

export async function POST(request: Request) {
  try {
    const workload: Workload = await request.json();

    // Validate workload details
    if (
      !Number.isSafeInteger(workload.users) ||
      workload.users < 1 ||
      !Number.isFinite(workload.storage) ||
      workload.storage < 0 ||
      !Number.isFinite(workload.dataOut) ||
      workload.dataOut < 0 ||
      !Array.isArray(workload.traffic) ||
      workload.traffic.length !== 24 ||
      !workload.traffic.every(
        (value) =>
          Number.isSafeInteger(value) && value >= 0
      ) ||
      typeof workload.osControl !== "boolean" ||
      typeof workload.campusData !== "boolean"
    ) {
      return Response.json(
        {
          success: false,
          message: "Invalid workload details. Please check all fields.",
        },
        { status: 400 }
      );
    }

    const costs = calculateCosts(workload);

    // Recommendation rules
    const serviceModel = workload.osControl ? "IaaS" : "PaaS";

    const deploymentModel = workload.campusData
      ? "Private Cloud"
      : "Public Cloud";

    return Response.json({
      success: true,
      currency: "INR",
      workload,
      recommendation: {
        serviceModel,
        deploymentModel,
      },
      costs,
      cheapestOption: costs[0],
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: "Unable to process the workload.",
      },
      { status: 500 }
    );
  }
}
