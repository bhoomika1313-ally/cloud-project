
"use client";

import { useEffect, useState } from "react";

type CostOption = {
  name: string;
  model: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
};

type Estimate = {
  success: boolean;
  currency: string;
  costs: CostOption[];
  cheapestOption: CostOption;
};

export default function CostEstimator() {
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedEstimate = localStorage.getItem("cloudwiseEstimate");

      if (!savedEstimate) {
        setError("No cost estimate found. Please analyse your workload first.");
        return;
      }

      const parsed: Estimate = JSON.parse(savedEstimate);

      if (
        !parsed.success ||
        !Array.isArray(parsed.costs) ||
        parsed.costs.length === 0
      ) {
        setError("The saved estimate is invalid. Please submit your workload again.");
        return;
      }

      setEstimate(parsed);
    } catch {
      setError("Unable to read your cost estimate. Please submit your workload again.");
    } finally {
      setLoading(false);
    }
  }, []);

  function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }

  if (loading) {
    return (
      <main className="main">
        <h2>Calculating your cloud costs... ☁️</h2>
      </main>
    );
  }

  if (error || !estimate) {
    return (
      <main className="main">
        <section className="welcome">
          <h1>Oops! 💗</h1>
          <p>{error || "Something went wrong."}</p>
          <a href="/workload" className="pink-button">
            Analyse Workload Again
          </a>
        </section>
      </main>
    );
  }

  const cheapest = estimate.cheapestOption;

  return (
    <main className="main">
      <header className="topbar">
        <div>
          <h2>Cloud Cost Estimator 💸</h2>
          <p>
            Compare monthly costs across different cloud solutions.
          </p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Your Cloud Cost Breakdown 🌸</h1>
        <p>
          We've received your workload and calculated the estimated
          monthly cost for each available cloud option.
        </p>
      </section>

      <section
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "20px",
          border: "1px solid #f9c8e0",
          marginBottom: "25px",
        }}
      >
        <p className="muted">CHEAPEST OPTION</p>
        <h1 style={{ color: "#be185d", fontSize: "30px" }}>
          {cheapest.name}
        </h1>
        <h2 style={{ fontSize: "27px", margin: "12px 0" }}>
          {formatMoney(cheapest.total)}
          <span style={{ fontSize: "14px", color: "#a58b9c" }}>
            {" "}/ month
          </span>
        </h2>
        <p className="muted">
          Based on the workload details you submitted.
        </p>
      </section>

      <h2 className="section-heading">
        All Cloud Pricing Options ✨
      </h2>

      <section
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "18px",
          border: "1px solid #fce7f3",
          overflowX: "auto",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            minWidth: "650px",
          }}
        >
          <thead>
            <tr style={{ background: "#fff0f7", color: "#be185d" }}>
              <th style={{ padding: "15px" }}>Cloud Option</th>
              <th style={{ padding: "15px" }}>Compute</th>
              <th style={{ padding: "15px" }}>Storage</th>
              <th style={{ padding: "15px" }}>Transfer</th>
              <th style={{ padding: "15px" }}>Monthly Total</th>
            </tr>
          </thead>

          <tbody>
            {estimate.costs.map((option) => (
              <tr
                key={option.name}
                style={{
                  borderBottom: "1px solid #fce7f3",
                  background:
                    option.name === cheapest.name
                      ? "#fff7fb"
                      : "white",
                }}
              >
                <td style={{ padding: "15px", fontWeight: "bold" }}>
                  {option.name}
                  {option.name === cheapest.name && (
                    <span
                      style={{
                        display: "block",
                        color: "#db2777",
                        fontSize: "11px",
                        marginTop: "5px",
                      }}
                    >
                      ✨ Cheapest
                    </span>
                  )}
                </td>

                <td style={{ padding: "15px" }}>
                  {formatMoney(option.compute)}
                </td>

                <td style={{ padding: "15px" }}>
                  {formatMoney(option.storage)}
                </td>

                <td style={{ padding: "15px" }}>
                  {formatMoney(option.transfer)}
                </td>

                <td
                  style={{
                    padding: "15px",
                    fontWeight: "bold",
                    color: "#be185d",
                  }}
                >
                  {formatMoney(option.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <h2 className="section-heading">
        Understanding Your Costs 🌷
      </h2>

      <section className="stats">
        <div className="stat-card">
          <div className="emoji">💻</div>
          <p className="muted">Compute Cost</p>
          <h2 style={{ fontSize: "21px" }}>
            {formatMoney(cheapest.compute)}
          </h2>
          <p className="muted">Cheapest option</p>
        </div>

        <div className="stat-card">
          <div className="emoji">🗄️</div>
          <p className="muted">Storage Cost</p>
          <h2 style={{ fontSize: "21px" }}>
            {formatMoney(cheapest.storage)}
          </h2>
          <p className="muted">Per month</p>
        </div>

        <div className="stat-card">
          <div className="emoji">🌐</div>
          <p className="muted">Transfer Cost</p>
          <h2 style={{ fontSize: "21px" }}>
            {formatMoney(cheapest.transfer)}
          </h2>
          <p className="muted">Per month</p>
        </div>
      </section>

      <section className="recommendation-actions">
        <a href="/recommendations" className="secondary-button">
          View Recommendations
        </a>

        <a href="/scaling" className="pink-button">
          Explore Scaling Simulator 📈
        </a>

        <a href="/workload" className="secondary-button">
          Change Workload
        </a>
      </section>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
