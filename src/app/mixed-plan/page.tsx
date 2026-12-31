
"use client";

import { useEffect, useState } from "react";

type Workload = {
  traffic: number[];
};

type Estimate = {
  workload?: Workload;
};

const CAPACITY = 100;
const UTILISATION = 0.70;
const HOURLY_RATE = 4;
const RESERVED_DISCOUNT = 0.40;
const HOURS_PER_MONTH = 720;
const DAYS_PER_MONTH = 30;

export default function MixedPlanPage() {
  const [estimate, setEstimate] = useState<Estimate | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("cloudwiseEstimate");

    if (saved) {
      try {
        setEstimate(JSON.parse(saved));
      } catch {
        setEstimate(null);
      }
    }
  }, []);

  const traffic = estimate?.workload?.traffic || [];

  const requiredInstances = traffic.map((requests) =>
    Math.max(1, Math.ceil(requests / (CAPACITY * UTILISATION)))
  );

  const peakInstances = Math.max(1, ...requiredInstances);

  let bestPlan = {
    reserved: 0,
    onDemand: 0,
    cost: Infinity,
  };

  for (let reserved = 0; reserved <= peakInstances; reserved++) {
    let monthlyCost =
      reserved * HOURLY_RATE * HOURS_PER_MONTH *
      (1 - RESERVED_DISCOUNT);

    for (const required of requiredInstances) {
      const extra = Math.max(0, required - reserved);
      monthlyCost += extra * HOURLY_RATE * DAYS_PER_MONTH;
    }

    if (monthlyCost < bestPlan.cost) {
      bestPlan = {
        reserved,
        onDemand: peakInstances - reserved,
        cost: monthlyCost,
      };
    }
  }

  const allOnDemandCost =
    requiredInstances.reduce((sum, count) => sum + count, 0) *
    HOURLY_RATE *
    DAYS_PER_MONTH;

  const allReservedCost =
    peakInstances * HOURLY_RATE *
    HOURS_PER_MONTH *
    (1 - RESERVED_DISCOUNT);

  const savings = allOnDemandCost - bestPlan.cost;

  const money = (value: number) =>
    "₹" + Math.round(value).toLocaleString("en-IN");

  if (traffic.length !== 24) {
    return (
      <main className="main">
        <section className="welcome">
          <h1>Mixed Cloud Plan 💗</h1>
          <p>
            Please create a workload with 24 hourly traffic
            values before using the mixed plan calculator.
          </p>
          <a href="/workload" className="pink-button">
            Create Workload ✨
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="main">
      <header className="topbar">
        <div>
          <h2>Mixed Cloud Plan</h2>
          <p>Save money with smarter provisioning ☁️</p>
        </div>
        <div className="profile">💗 CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Your Cheapest Cloud Combination 🌸</h1>
        <p>
          CloudWise calculates how many reserved and
          on-demand instances your workload needs.
        </p>
      </section>

      <section className="stats">
        <div className="stat-card">
          <div className="emoji">🔒</div>
          <p className="muted">Reserved Instances</p>
          <h2>{bestPlan.reserved}</h2>
          <p className="muted">40% discounted rate</p>
        </div>

        <div className="stat-card">
          <div className="emoji">⚡</div>
          <p className="muted">On-Demand Instances</p>
          <h2>{bestPlan.onDemand}</h2>
          <p className="muted">For traffic peaks</p>
        </div>

        <div className="stat-card">
          <div className="emoji">💰</div>
          <p className="muted">Estimated Mixed Cost</p>
          <h2>{money(bestPlan.cost)}</h2>
          <p className="muted">Monthly compute cost</p>
        </div>
      </section>

      <section className="stat-card" style={{ marginTop: 25 }}>
        <h2>Cost Comparison 📊</h2>

        <div style={{ marginTop: 20 }}>
          <p>All On-Demand</p>
          <h2>{money(allOnDemandCost)}</h2>
        </div>

        <div style={{ marginTop: 20 }}>
          <p>All Reserved</p>
          <h2>{money(allReservedCost)}</h2>
        </div>

        <div style={{ marginTop: 20 }}>
          <p>Optimised Mixed Plan</p>
          <h2>{money(bestPlan.cost)}</h2>
        </div>

        <div style={{
          marginTop: 25,
          padding: 18,
          borderRadius: 15,
          background: "#fff0f6"
        }}>
          <h3>🎀 Monthly Savings</h3>
          <h2>{money(savings)}</h2>
          <p>
            Compared with using only on-demand instances.
          </p>
        </div>
      </section>

      <section className="stat-card" style={{ marginTop: 25 }}>
        <h2>How CloudWise decided 💡</h2>
        <p style={{ marginTop: 12 }}>
          1. It calculates the instances required for every
          traffic hour.
        </p>
        <p style={{ marginTop: 12 }}>
          2. It tests different numbers of reserved instances.
        </p>
        <p style={{ marginTop: 12 }}>
          3. It adds on-demand instances whenever traffic
          exceeds reserved capacity.
        </p>
        <p style={{ marginTop: 12 }}>
          4. It selects the combination with the lowest
          estimated monthly compute cost.
        </p>
      </section>

      <footer className="footer">
        Made with 💗 and cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
