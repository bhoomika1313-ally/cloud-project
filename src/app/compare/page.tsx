
"use client";

import { useEffect, useState } from "react";

type Workload = {
  users: number;
  storage: number;
  dataOut: number;
  template: string;
  traffic: number[];
  osControl: boolean;
  campusData: boolean;
};

type Scenario = {
  id: string;
  name: string;
  createdAt: string;
  workload: Workload;
  estimate?: {
    recommendation?: {
      serviceModel?: string;
      deploymentModel?: string;
    };
    cheapestOption?: {
      name?: string;
      total?: number;
    };
  } | null;
};

export default function CompareScenarios() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchScenarios() {
      try {
        const response = await fetch("/api/scenarios");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load scenarios");
        }

        setScenarios(data.scenarios);
      } catch (error) {
        console.error(error);
        setMessage("Could not load saved scenarios.");
      } finally {
        setLoading(false);
      }
    }

    fetchScenarios();
  }, []);

  const first = scenarios.find((s) => s.id === firstId);
  const second = scenarios.find((s) => s.id === secondId);

  function averageTraffic(traffic: number[]) {
    if (!traffic?.length) return 0;

    return (
      traffic.reduce((total, value) => total + value, 0) /
      traffic.length
    );
  }

  function peakTraffic(traffic: number[]) {
    return traffic?.length ? Math.max(...traffic) : 0;
  }

  function comparisonRow(
    label: string,
    value1: string | number,
    value2: string | number
  ) {
    return (
      <div className="detail-row" key={label}>
        <span>{label}</span>
        <strong>{value1} vs {value2}</strong>
      </div>
    );
  }

  return (
    <main className="main recommendation-page">
      <header className="topbar">
        <div>
          <h2>Compare Scenarios 🎀</h2>
          <p>Discover which workload suits your cloud needs.</p>
        </div>

        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Two workloads. One comparison. 💗</h1>
        <p>
          Select any two saved scenarios to compare their
          requirements and cloud recommendations.
        </p>
      </section>

      <section className="recommendation-details">
        <h2>🌸 Choose Your Scenarios</h2>

        {loading ? (
          <p className="muted">Loading saved scenarios...</p>
        ) : scenarios.length < 2 ? (
          <>
            <p className="muted">
              You need at least two saved scenarios to compare.
            </p>

            <a href="/saved" className="pink-button">
              Go to Saved Scenarios
            </a>
          </>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
              marginTop: 20,
            }}
          >
            <label>
              <strong>First Scenario</strong>

              <select
                value={firstId}
                onChange={(e) => setFirstId(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: 13,
                  marginTop: 10,
                  borderRadius: 10,
                  border: "1px solid #f3c6df",
                  background: "#fffafd",
                }}
              >
                <option value="">Select scenario</option>

                {scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <strong>Second Scenario</strong>

              <select
                value={secondId}
                onChange={(e) => setSecondId(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: 13,
                  marginTop: 10,
                  borderRadius: 10,
                  border: "1px solid #f3c6df",
                  background: "#fffafd",
                }}
              >
                <option value="">Select scenario</option>

                {scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {message && (
          <p style={{ color: "#be185d", marginTop: 15 }}>
            {message}
          </p>
        )}
      </section>

      {first && second && (
        <>
          {firstId === secondId ? (
            <section className="recommendation-details">
              <p className="muted">
                Please select two different scenarios to compare.
              </p>
            </section>
          ) : (
            <>
              <h2 className="section-heading">
                📊 Comparison Results
              </h2>

              <div className="recommendation-grid">
                {[first, second].map((scenario) => (
                  <section
                    className="recommendation-card"
                    key={scenario.id}
                  >
                    <div className="recommendation-icon">☁️</div>

                    <span className="recommendation-tag">
                      SELECTED SCENARIO
                    </span>

                    <h3 style={{ marginTop: 15 }}>
                      {scenario.name}
                    </h3>

                    <p className="muted">
                      {scenario.workload.template}
                    </p>
                  </section>
                ))}
              </div>

              <section className="recommendation-details">
                <h2>✨ Side-by-Side Comparison</h2>

                <div className="detail-row">
                  <strong>Parameter</strong>
                  <strong>{first.name}</strong>
                  <strong>{second.name}</strong>
                </div>

                {[
                  ["Users", first.workload.users, second.workload.users],
                  ["Workload", first.workload.template, second.workload.template],
                  ["Storage", `${first.workload.storage} GB`, `${second.workload.storage} GB`],
                  ["Data transfer", `${first.workload.dataOut} GB`, `${second.workload.dataOut} GB`],
                  ["Peak traffic", `${peakTraffic(first.workload.traffic)} req/s`, `${peakTraffic(second.workload.traffic)} req/s`],
                  ["Average traffic", `${averageTraffic(first.workload.traffic).toFixed(1)} req/s`, `${averageTraffic(second.workload.traffic).toFixed(1)} req/s`],
                  ["OS-level control", first.workload.osControl ? "Yes" : "No", second.workload.osControl ? "Yes" : "No"],
                  ["Campus-only data", first.workload.campusData ? "Yes" : "No", second.workload.campusData ? "Yes" : "No"],
                  ["Service model", first.estimate?.recommendation?.serviceModel || "Not available", second.estimate?.recommendation?.serviceModel || "Not available"],
                  ["Deployment model", first.estimate?.recommendation?.deploymentModel || "Not available", second.estimate?.recommendation?.deploymentModel || "Not available"],
                  ["Cheapest option", first.estimate?.cheapestOption?.name || "Not available", second.estimate?.cheapestOption?.name || "Not available"],
                  ["Estimated monthly cost", first.estimate?.cheapestOption?.total != null ? `₹${first.estimate.cheapestOption.total.toLocaleString("en-IN")}` : "Not available", second.estimate?.cheapestOption?.total != null ? `₹${second.estimate.cheapestOption.total.toLocaleString("en-IN")}` : "Not available"],
                ].map(([label, value1, value2]) => (
                  <div className="detail-row" key={String(label)}>
                    <span>{label}</span>
                    <strong>{value1}</strong>
                    <strong>{value2}</strong>
                  </div>
                ))}
              </section>
            </>
          )}
        </>
      )}

      <div className="recommendation-actions">
        <a href="/saved" className="secondary-button">
          ← Saved Scenarios
        </a>

        <a href="/" className="pink-button">
          Back to Dashboard
        </a>
      </div>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
