
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

export default function SharedScenario() {
  const params = useParams();
  const id = params.id as string;

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadScenario() {
      try {
        const response = await fetch(`/api/scenarios/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Scenario not found");
        }

        setScenario(data.scenario);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) loadScenario();
  }, [id]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Scenario link copied! 💗");
    } catch {
      alert("Could not copy the link. Please copy it from your browser.");
    }
  }

  if (loading) {
    return (
      <main className="main recommendation-page">
        <section className="recommendation-details">
          <h2>Loading your cloud scenario... ☁️</h2>
        </section>
      </main>
    );
  }

  if (error || !scenario) {
    return (
      <main className="main recommendation-page">
        <section className="recommendation-details">
          <h1>Oops! ☁️</h1>
          <p className="muted">
            {error || "This scenario could not be found."}
          </p>
          <a href="/saved" className="pink-button">
            Back to Saved Scenarios
          </a>
        </section>
      </main>
    );
  }

  const workload = scenario.workload;

  return (
    <main className="main recommendation-page">
      <header className="topbar">
        <div>
          <h2>CloudWise ☁️</h2>
          <p>Shared cloud workload scenario</p>
        </div>
        <div className="profile">🎀 CloudWise</div>
      </header>

      <section className="welcome">
        <h1>{scenario.name} 💗</h1>
        <p>
          Here's a shared view of this cloud workload and its details.
        </p>

        <button
          className="pink-button"
          onClick={copyLink}
          style={{ marginTop: 18 }}
        >
          🔗 Copy Shareable Link
        </button>
      </section>

      <section className="recommendation-details">
        <h2>🌸 Workload Details</h2>

        <div className="detail-row">
          <span>Number of users</span>
          <strong>{workload.users}</strong>
        </div>

        <div className="detail-row">
          <span>Workload type</span>
          <strong>{workload.template}</strong>
        </div>

        <div className="detail-row">
          <span>Storage required</span>
          <strong>{workload.storage} GB</strong>
        </div>

        <div className="detail-row">
          <span>Data transfer out</span>
          <strong>{workload.dataOut} GB</strong>
        </div>

        <div className="detail-row">
          <span>OS-level control needed</span>
          <strong>{workload.osControl ? "Yes" : "No"}</strong>
        </div>

        <div className="detail-row">
          <span>Data must stay on campus</span>
          <strong>{workload.campusData ? "Yes" : "No"}</strong>
        </div>

        <div className="detail-row">
          <span>Saved on</span>
          <strong>
            {new Date(scenario.createdAt).toLocaleString("en-IN")}
          </strong>
        </div>
      </section>

      <section className="recommendation-details">
        <h2>📊 Traffic Pattern</h2>

        {workload.traffic?.length ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              gap: 10,
              marginTop: 20,
            }}
          >
            {workload.traffic.map((value, index) => (
              <div
                key={index}
                style={{
                  background: "#fff0f7",
                  border: "1px solid #f3c6df",
                  borderRadius: 10,
                  padding: 10,
                  textAlign: "center",
                }}
              >
                <strong style={{ color: "#be185d" }}>
                  {value}
                </strong>
                <p className="muted" style={{ fontSize: 12 }}>
                  Hour {index + 1}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No traffic data available.</p>
        )}
      </section>

      {scenario.estimate && (
        <section className="recommendation-details">
          <h2>☁️ Cloud Recommendations</h2>

          <div className="detail-row">
            <span>Service model</span>
            <strong>
              {scenario.estimate.recommendation?.serviceModel || "N/A"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Deployment model</span>
            <strong>
              {scenario.estimate.recommendation?.deploymentModel || "N/A"}
            </strong>
          </div>

          {scenario.estimate.cheapestOption && (
            <div className="detail-row">
              <span>Cheapest option</span>
              <strong>
                {scenario.estimate.cheapestOption.name || "N/A"}
                {typeof scenario.estimate.cheapestOption.total === "number"
                  ? ` — ₹${scenario.estimate.cheapestOption.total.toLocaleString("en-IN")}`
                  : ""}
              </strong>
            </div>
          )}
        </section>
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
