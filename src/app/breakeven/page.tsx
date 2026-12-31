
"use client";

import { useEffect, useState } from "react";

type CostOption = {
  name: string;
  total: number;
};

type Estimate = {
  costs?: CostOption[];
};

const PURCHASE_COST = 240000;
const MONTHLY_UPKEEP = 3000;
const AMORTISATION_MONTHS = 36;

export default function BreakEvenPage() {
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

  const costs = estimate?.costs || [];

  const onPrem = costs.find((item) =>
    item.name.toLowerCase().includes("on-prem")
  );

  const cloudOptions = costs.filter(
    (item) => !item.name.toLowerCase().includes("on-prem")
  );

  const cheapestCloud = [...cloudOptions].sort(
    (a, b) => a.total - b.total
  )[0];

  const monthlyCloudCost = cheapestCloud?.total || 0;

  // Remove the amortised server cost and upkeep to estimate
  // the shared storage and data transfer charges.
  const monthlyServerAmortisation =
    PURCHASE_COST / AMORTISATION_MONTHS;

  const commonMonthlyCost = onPrem
    ? Math.max(
        0,
        onPrem.total - monthlyServerAmortisation - MONTHLY_UPKEEP
      )
    : 0;

  const monthlyOnPremCost = MONTHLY_UPKEEP + commonMonthlyCost;

  const breakEvenMonth =
    monthlyCloudCost > monthlyOnPremCost
      ? Math.ceil(
          PURCHASE_COST /
            (monthlyCloudCost - monthlyOnPremCost)
        )
      : null;

  const chartMonths = [1, 6, 12, 18, 24, 30, 36, 42, 48];

  const maxCost = Math.max(
    ...chartMonths.map((month) => monthlyCloudCost * month),
    ...chartMonths.map(
      (month) => PURCHASE_COST + monthlyOnPremCost * month
    ),
    1
  );

  const formatMoney = (amount: number) =>
    "₹" + Math.round(amount).toLocaleString("en-IN");

  if (!estimate) {
    return (
      <main className="main">
        <div className="welcome">
          <h1>Break-Even Analysis 🌸</h1>
          <p>
            First create a workload estimate so CloudWise can
            calculate your break-even point.
          </p>
          <a href="/workload" className="pink-button">
            Create Workload ✨
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="main">
      <header className="topbar">
        <div>
          <h2>Break-Even Analysis</h2>
          <p>When does on-premise become cheaper? ☁️</p>
        </div>
        <div className="profile">💗 CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Cloud vs On-Premise 🌸</h1>
        <p>
          Compare the long-term cost of cloud services with
          purchasing and maintaining your own server.
        </p>
      </section>

      {!cheapestCloud || !onPrem ? (
        <section className="stat-card">
          <h3>Cost data unavailable</h3>
          <p>
            We couldn't find the required cloud and on-premise
            costs. Please generate a fresh estimate.
          </p>
          <a href="/workload" className="pink-button">
            Create New Estimate
          </a>
        </section>
      ) : (
        <>
          <section className="stats">
            <div className="stat-card">
              <div className="emoji">☁️</div>
              <p className="muted">Cheapest Cloud Option</p>
              <h2>{cheapestCloud.name}</h2>
              <p>{formatMoney(monthlyCloudCost)} / month</p>
            </div>

            <div className="stat-card">
              <div className="emoji">🖥️</div>
              <p className="muted">On-Premise Monthly Cost</p>
              <h2>{formatMoney(monthlyOnPremCost)}</h2>
              <p>After server purchase</p>
            </div>

            <div className="stat-card">
              <div className="emoji">⏳</div>
              <p className="muted">Break-Even Point</p>
              <h2>
                {breakEvenMonth
                  ? `${breakEvenMonth} months`
                  : "Not reached"}
              </h2>
              <p>Based on current monthly costs</p>
            </div>
          </section>

          <section className="stat-card" style={{ marginTop: 25 }}>
            <h2>Cost Comparison 📊</h2>
            <p className="muted">
              Cumulative cost over time
            </p>

            <div style={{ display: "flex", gap: 20, margin: "20px 0", flexWrap: "wrap" }}>
              <span>🩷 Cloud</span>
              <span>💜 On-Premise</span>
            </div>

            {chartMonths.map((month) => {
              const cloudTotal = monthlyCloudCost * month;
              const onPremTotal =
                PURCHASE_COST + monthlyOnPremCost * month;

              return (
                <div key={month} style={{ marginBottom: 25 }}>
                  <strong>Month {month}</strong>

                  <p className="muted" style={{ marginBottom: 5 }}>
                    Cloud: {formatMoney(cloudTotal)}
                  </p>
                  <div style={{
                    background: "#fce4ef",
                    height: 14,
                    borderRadius: 20,
                    overflow: "hidden"
                  }}>
                    <div style={{
                      width: `${(cloudTotal / maxCost) * 100}%`,
                      background: "#ed8bb8",
                      height: "100%",
                      borderRadius: 20
                    }} />
                  </div>

                  <p className="muted" style={{ marginBottom: 5 }}>
                    On-Premise: {formatMoney(onPremTotal)}
                  </p>
                  <div style={{
                    background: "#eee5ff",
                    height: 14,
                    borderRadius: 20,
                    overflow: "hidden"
                  }}>
                    <div style={{
                      width: `${(onPremTotal / maxCost) * 100}%`,
                      background: "#ad8be8",
                      height: "100%",
                      borderRadius: 20
                    }} />
                  </div>
                </div>
              );
            })}
          </section>

          <section className="stat-card" style={{ marginTop: 25 }}>
            <h2>What does this mean? 💡</h2>

            <p>
              The on-premise server requires an initial investment
              of {formatMoney(PURCHASE_COST)}.
            </p>

            <p style={{ marginTop: 12 }}>
              Its monthly upkeep is {formatMoney(MONTHLY_UPKEEP)},
              plus shared storage and data transfer charges.
            </p>

            {breakEvenMonth ? (
              <p style={{ marginTop: 12 }}>
                Based on these estimates, on-premise becomes
                cheaper after approximately{" "}
                <strong>{breakEvenMonth} months</strong>.
              </p>
            ) : (
              <p style={{ marginTop: 12 }}>
                With the current costs, on-premise does not
                become cheaper than the selected cloud option.
              </p>
            )}

            <p className="muted" style={{ marginTop: 15 }}>
              This calculation assumes the same monthly workload
              and costs throughout the comparison period.
            </p>
          </section>
        </>
      )}

      <footer className="footer">
        Made with 💗 and cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
