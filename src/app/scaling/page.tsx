
"use client";

import { useEffect, useState } from "react";

type Workload = {
  traffic: number[];
};

const CAPACITY = 150;
const UTILISATION = 0.70;
const MIN_INSTANCES = 1;
const SCALE_UP_DELAY = 1;
const RATE_PER_HOUR = 6;
const DAYS_PER_MONTH = 30;

export default function ScalingSimulator() {
  const [workload, setWorkload] = useState<Workload | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("cloudwiseWorkload");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        if (
          Array.isArray(parsed.traffic) &&
          parsed.traffic.length === 24 &&
          parsed.traffic.every(
            (value: unknown) =>
              Number.isSafeInteger(value) && Number(value) >= 0
          )
        ) {
          setWorkload(parsed);
        }
      } catch {
        setWorkload(null);
      }
    }
  }, []);

  function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }

  if (!workload) {
    return (
      <main className="main">
        <section className="welcome">
          <h1>No workload found! 💗</h1>
          <p>Please submit your workload before using the scaling simulator.</p>
          <a href="/workload" className="pink-button">
            Plan Workload
          </a>
        </section>
      </main>
    );
  }

  const traffic = workload.traffic;

  // Ideal instances required without scaling delay
  const required = traffic.map((requests) =>
    Math.max(
      MIN_INSTANCES,
      Math.ceil(requests / (CAPACITY * UTILISATION))
    )
  );

  // Simulate actual instances with a one-hour scale-up delay
  const actual: number[] = [];

  let activeInstances = MIN_INSTANCES;
  let pendingInstances = 0;

  for (let hour = 0; hour < 24; hour++) {
    // Instances requested in the previous hour become available now
    activeInstances += pendingInstances;
    pendingInstances = 0;

    // Scale down immediately when demand decreases
    if (activeInstances > required[hour]) {
      activeInstances = Math.max(
        MIN_INSTANCES,
        required[hour]
      );
    }

    // Record instances available during this hour
    actual.push(activeInstances);

    // If more instances are needed, schedule them for next hour
    if (required[hour] > activeInstances) {
      pendingInstances = required[hour] - activeInstances;
    }
  }

  // Calculate traffic capacity and SLA breaches
  const availableCapacity = actual.map(
    (instances) =>
      instances * CAPACITY * UTILISATION
  );

  const unmetTraffic = traffic.map(
    (requests, hour) =>
      Math.max(0, requests - availableCapacity[hour])
  );

  const breachHours = unmetTraffic.filter(
    (requests) => requests > 0
  ).length;

  // Calculate instance-hours
  const idealInstanceHours = required.reduce(
    (total, count) => total + count,
    0
  );

  const actualInstanceHours = actual.reduce(
    (total, count) => total + count,
    0
  );

  const peakInstances = Math.max(...required);

  const fixedInstanceHours = peakInstances * 24;

  // Over-provisioning waste
  const excessInstances = actual.reduce(
    (total, count, hour) =>
      total + Math.max(0, count - required[hour]),
    0
  );

  const wastePercentage =
    actualInstanceHours > 0
      ? (excessInstances / actualInstanceHours) * 100
      : 0;

  // Monthly cost calculations
  const fixedMonthlyCost =
    fixedInstanceHours * RATE_PER_HOUR * DAYS_PER_MONTH;

  const elasticMonthlyCost =
    actualInstanceHours * RATE_PER_HOUR * DAYS_PER_MONTH;

  const moneySaved = fixedMonthlyCost - elasticMonthlyCost;

  const maxTraffic = Math.max(...traffic, 1);

  const maxInstances = Math.max(
    peakInstances,
    ...actual,
    1
  );

  return (
    <main className="main">
      <header className="topbar">
        <div>
          <h2>Elastic Scaling Simulator 📈</h2>
          <p>
            Understand how your cloud resources respond to changing traffic.
          </p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Let's watch your cloud scale! ☁️</h1>
        <p>
          CloudWise simulates hourly PaaS instance requirements,
          including the one-hour scale-up delay.
        </p>
      </section>

      <section className="stats">
        <div className="stat-card">
          <div className="emoji">🖥️</div>
          <p className="muted">Peak Instances Needed</p>
          <h2>{peakInstances}</h2>
          <p className="muted">For your highest traffic hour</p>
        </div>

        <div className="stat-card">
          <div className="emoji">⚠️</div>
          <p className="muted">SLA Breach Hours</p>
          <h2>{breachHours}</h2>
          <p className="muted">Hours with unmet traffic</p>
        </div>

        <div className="stat-card">
          <div className="emoji">💰</div>
          <p className="muted">Monthly Money Saved</p>
          <h2 style={{ fontSize: "21px" }}>
            {formatMoney(moneySaved)}
          </h2>
          <p className="muted">Compared with fixed peak provisioning</p>
        </div>
      </section>

      <h2 className="section-heading">
        🌸 System Configuration
      </h2>

      <section className="recommendation-details">
        <div className="detail-row">
          <span>Instance type</span>
          <strong>PaaS App Instance</strong>
        </div>

        <div className="detail-row">
          <span>Instance capacity</span>
          <strong>{CAPACITY} requests/second</strong>
        </div>

        <div className="detail-row">
          <span>Target utilisation</span>
          <strong>{UTILISATION * 100}%</strong>
        </div>

        <div className="detail-row">
          <span>Minimum instances</span>
          <strong>{MIN_INSTANCES}</strong>
        </div>

        <div className="detail-row">
          <span>Scale-up delay</span>
          <strong>{SCALE_UP_DELAY} hour</strong>
        </div>

        <div className="detail-row">
          <span>Price per instance</span>
          <strong>₹{RATE_PER_HOUR}/hour</strong>
        </div>
      </section>

      <h2 className="section-heading">
        📊 Hourly Scaling Chart
      </h2>

      <section className="recommendation-details">
        <p className="muted">
          Pink = instances required immediately. Purple = instances actually
          available after applying the scale-up delay.
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "end",
            gap: "5px",
            height: "230px",
            padding: "20px 5px 0",
            borderBottom: "1px solid #fce7f3",
            overflowX: "auto",
          }}
        >
          {required.map((count, hour) => (
            <div
              key={hour}
              title={`${hour}:00 | Required: ${count} | Available: ${actual[hour]}`}
              style={{
                minWidth: "22px",
                flex: 1,
                height: "100%",
                display: "flex",
                alignItems: "end",
                gap: "2px",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: `${(count / maxInstances) * 100}%`,
                  minHeight: "3px",
                  background: "#ec4899",
                  borderRadius: "5px 5px 0 0",
                }}
              />

              <div
                style={{
                  flex: 1,
                  height: `${(actual[hour] / maxInstances) * 100}%`,
                  minHeight: "3px",
                  background: "#a78bfa",
                  borderRadius: "5px 5px 0 0",
                }}
              />
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "10px",
            color: "#ad94a5",
            fontSize: "11px",
          }}
        >
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            marginTop: "20px",
            fontSize: "13px",
          }}
        >
          <span>🩷 Required instances</span>
          <span>💜 Available instances</span>
        </div>
      </section>

      <h2 className="section-heading">
        ⏰ Hour-by-Hour Simulation
      </h2>

      <section className="cost-table-wrapper">
        <table className="cost-table">
          <thead>
            <tr>
              <th>Hour</th>
              <th>Traffic</th>
              <th>Required</th>
              <th>Available</th>
              <th>Unmet Traffic</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {traffic.map((requests, hour) => (
              <tr key={hour}>
                <td>{String(hour).padStart(2, "0")}:00</td>
                <td>{requests} req/s</td>
                <td>{required[hour]}</td>
                <td>{actual[hour]}</td>
                <td>{unmetTraffic[hour].toFixed(2)} req/s</td>
                <td
                  style={{
                    color:
                      unmetTraffic[hour] > 0
                        ? "#dc2626"
                        : "#16a34a",
                    fontWeight: "bold",
                  }}
                >
                  {unmetTraffic[hour] > 0
                    ? "SLA Breach"
                    : "Healthy"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <h2 className="section-heading">
        💸 Scaling Cost Analysis
      </h2>

      <section className="recommendation-grid">
        <div className="recommendation-card">
          <div className="recommendation-icon">🏢</div>
          <h3>Fixed Peak Provisioning</h3>
          <h1 style={{ fontSize: "25px" }}>
            {formatMoney(fixedMonthlyCost)}
          </h1>
          <p>
            Keeps {peakInstances} instances running throughout
            all 24 hours of every day.
          </p>
        </div>

        <div className="recommendation-card">
          <div className="recommendation-icon">☁️</div>
          <h3>Elastic Provisioning</h3>
          <h1 style={{ fontSize: "25px" }}>
            {formatMoney(elasticMonthlyCost)}
          </h1>
          <p>
            Uses {actualInstanceHours} instance-hours per day,
            with delayed scale-up.
          </p>
        </div>
      </section>

      <section className="recommendation-details">
        <h2>🌷 Simulation Summary</h2>

        <div className="detail-row">
          <span>Ideal instance-hours per day</span>
          <strong>{idealInstanceHours}</strong>
        </div>

        <div className="detail-row">
          <span>Actual instance-hours per day</span>
          <strong>{actualInstanceHours}</strong>
        </div>

        <div className="detail-row">
          <span>Over-provisioning waste</span>
          <strong>{wastePercentage.toFixed(2)}%</strong>
        </div>

        <div className="detail-row">
          <span>Monthly fixed cost</span>
          <strong>{formatMoney(fixedMonthlyCost)}</strong>
        </div>

        <div className="detail-row">
          <span>Monthly elastic cost</span>
          <strong>{formatMoney(elasticMonthlyCost)}</strong>
        </div>

        <div className="detail-row">
          <span>Monthly savings</span>
          <strong style={{ color: "#be185d" }}>
            {formatMoney(moneySaved)}
          </strong>
        </div>

        <p className="muted" style={{ lineHeight: 1.7, marginTop: "20px" }}>
          Note: The simulation assumes the daily traffic pattern repeats
          for 30 days. New instances requested during an hour become
          available in the following hour. SLA breach hours represent
          hours when available capacity is below incoming traffic.
        </p>
      </section>

      <div className="recommendation-actions">
        <a href="/cost" className="secondary-button">
          View Cost Comparison 💸
        </a>

        <a href="/recommendations" className="secondary-button">
          View Recommendations ✨
        </a>

        <a href="/workload" className="pink-button">
          Change Workload
        </a>
      </div>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
