
"use client";

import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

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
  estimate?: any;
};

export default function SavedScenarios() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentWorkload, setCurrentWorkload] =
    useState<Workload | null>(null);
  const [scenarioName, setScenarioName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
      setMessage("Could not load scenarios. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const savedWorkload = localStorage.getItem("cloudwiseWorkload");

    if (savedWorkload) {
      try {
        setCurrentWorkload(JSON.parse(savedWorkload));
      } catch {
        setCurrentWorkload(null);
      }
    }

    fetchScenarios();
  }, []);

  async function saveScenario() {
    if (!currentWorkload) {
      setMessage("Please create a workload before saving a scenario.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const savedEstimate = localStorage.getItem("cloudwiseEstimate");

      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name:
            scenarioName.trim() ||
            `My Scenario ${scenarios.length + 1}`,
          workload: currentWorkload,
          estimate: savedEstimate ? JSON.parse(savedEstimate) : null,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save scenario");
      }

      setScenarioName("");
      setMessage("Your scenario has been saved successfully! 💗");

      await fetchScenarios();
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteScenario(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this scenario?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/scenarios", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete scenario");
      }

      setMessage("Scenario deleted successfully.");
      await fetchScenarios();
    } catch (error) {
      console.error(error);
      setMessage("Could not delete scenario. Please try again.");
    }
  }

  function loadScenario(scenario: Scenario) {
    localStorage.setItem(
      "cloudwiseWorkload",
      JSON.stringify(scenario.workload)
    );

    if (scenario.estimate) {
      localStorage.setItem(
        "cloudwiseEstimate",
        JSON.stringify(scenario.estimate)
      );
    }

    window.location.href = "/recommendations";
  }

  async function shareScenario(id: string) {
    const shareLink = `${window.location.origin}/scenario/${id}`;

    try {
      await navigator.clipboard.writeText(shareLink);
      setMessage("Shareable link copied successfully! 💗");
    } catch {
      window.prompt("Copy your scenario link:", shareLink);
    }
  }

  function downloadPDF(scenario: Scenario) {
    const doc = new jsPDF();

    const workload = scenario.workload;
    const estimate = scenario.estimate;

    let y = 20;

    function addLine(label: string, value: string) {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.text(label, 15, y);

      doc.setFont("helvetica", "normal");
      doc.text(value, 85, y);

      y += 9;
    }

    function addHeading(heading: string) {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      y += 6;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(heading, 15, y);
      y += 10;

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
    }

    function money(value: number) {
      return "INR " + Math.round(value).toLocaleString("en-IN");
    }

    // Report title
    doc.setFillColor(250, 225, 240);
    doc.rect(0, 0, 210, 43, "F");

    doc.setTextColor(190, 24, 93);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(23);
    doc.text("CloudWise Report", 15, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 60, 85);
    doc.text("Cloud workload and cost analysis", 15, 30);

    y = 55;

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(10);

    addHeading("1. Scenario Information");

    addLine("Scenario name:", scenario.name);
    addLine(
      "Created on:",
      new Date(scenario.createdAt).toLocaleDateString("en-IN")
    );

    addHeading("2. Workload Details");

    addLine("Number of users:", String(workload.users));
    addLine("Workload template:", workload.template);
    addLine("Storage:", `${workload.storage} GB`);
    addLine("Data transfer out:", `${workload.dataOut} GB`);
    addLine(
      "OS-level control:",
      workload.osControl ? "Required" : "Not required"
    );
    addLine(
      "Campus-only data:",
      workload.campusData ? "Yes" : "No"
    );

    addHeading("3. Hourly Traffic");

    const traffic = workload.traffic || [];

    traffic.forEach((value, index) => {
      addLine(`Hour ${index + 1}:`, `${value} requests/second`);
    });

    if (estimate?.recommendation) {
      addHeading("4. Cloud Recommendations");

      addLine(
        "Service model:",
        String(estimate.recommendation.serviceModel || "Not available")
      );

      addLine(
        "Deployment model:",
        String(estimate.recommendation.deploymentModel || "Not available")
      );
    }

    if (Array.isArray(estimate?.costs)) {
      addHeading("5. Monthly Cost Comparison");

      estimate.costs.forEach((option: any) => {
        addLine(
          option.name || "Cloud option",
          money(Number(option.total || 0))
        );
      });
    } else {
      addHeading("5. Monthly Cost Comparison");
      addLine("Cost details:", "No saved estimate available");
    }

    if (estimate?.cheapestOption) {
      const cheapest =
        typeof estimate.cheapestOption === "object"
          ? estimate.cheapestOption.name || "Available"
          : String(estimate.cheapestOption);

      addHeading("6. Cheapest Option");
      addLine("Recommended option:", cheapest);
    }

    // Footer
    const pageCount = doc.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page);
      doc.setFontSize(9);
      doc.setTextColor(150, 100, 130);
      doc.text(
        `CloudWise | Page ${page} of ${pageCount}`,
        15,
        290
      );
    }

    const fileName =
      scenario.name.replace(/[^a-z0-9]/gi, "_") + "_Report.pdf";

    doc.save(fileName);
    setMessage(`PDF report downloaded for ${scenario.name}! 💗`);
  }

  return (
    <main className="main recommendation-page">
      <header className="topbar">
        <div>
          <h2>Saved Scenarios 🧁</h2>
          <p>Keep your cloud workload ideas organised.</p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Your cloud ideas, saved! 💗</h1>
        <p>
          Save your current workload and return to it whenever
          you want to explore your cloud recommendations again.
        </p>
      </section>

      <section className="recommendation-details">
        <h2>🌸 Save a New Scenario</h2>

        {currentWorkload ? (
          <>
            <p className="muted">
              Your latest workload is ready to save.
            </p>

            <label
              style={{
                display: "block",
                color: "#713c5b",
                fontWeight: "bold",
                marginTop: 18,
              }}
            >
              Scenario name

              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="Example: College ERP Workload"
                style={{
                  display: "block",
                  width: "100%",
                  padding: 13,
                  marginTop: 10,
                  border: "1px solid #f3c6df",
                  borderRadius: 11,
                  background: "#fffafd",
                }}
              />
            </label>

            <button
              className="pink-button"
              onClick={saveScenario}
              disabled={saving}
              style={{ marginTop: 18 }}
            >
              {saving ? "Saving..." : "💗 Save Current Workload"}
            </button>
          </>
        ) : (
          <>
            <p className="muted">
              You haven't created a workload yet.
            </p>

            <a href="/workload" className="pink-button">
              Create a Workload
            </a>
          </>
        )}

        {message && (
          <p style={{ color: "#be185d", marginTop: 15 }}>
            {message}
          </p>
        )}
      </section>

      <h2 className="section-heading">
        Your Saved Workloads ✨
      </h2>

      {loading ? (
        <section className="recommendation-details">
          <p className="muted" style={{ textAlign: "center" }}>
            Loading your saved scenarios... ☁️
          </p>
        </section>
      ) : scenarios.length === 0 ? (
        <section className="recommendation-details">
          <div style={{ textAlign: "center", padding: 25 }}>
            <div style={{ fontSize: 45 }}>☁️</div>

            <h3 style={{ color: "#be185d", margin: "15px 0" }}>
              Nothing saved yet!
            </h3>

            <p className="muted">
              Your saved scenarios will appear here.
            </p>
          </div>
        </section>
      ) : (
        <div className="recommendation-grid">
          {scenarios.map((scenario) => (
            <section
              className="recommendation-card"
              key={scenario.id}
            >
              <div className="recommendation-icon">🎀</div>

              <span className="recommendation-tag">
                SAVED SCENARIO
              </span>

              <h3 style={{ marginTop: 18 }}>
                {scenario.name}
              </h3>

              <p className="muted">
                Saved on:{" "}
                {new Date(scenario.createdAt).toLocaleString("en-IN")}
              </p>

              <hr />

              <div className="detail-row">
                <span>Users</span>
                <strong>{scenario.workload.users}</strong>
              </div>

              <div className="detail-row">
                <span>Workload</span>
                <strong>{scenario.workload.template}</strong>
              </div>

              <div className="detail-row">
                <span>Storage</span>
                <strong>{scenario.workload.storage} GB</strong>
              </div>

              <div className="detail-row">
                <span>Data transfer</span>
                <strong>{scenario.workload.dataOut} GB</strong>
              </div>

              <div className="recommendation-actions">
                <button
                  className="pink-button"
                  onClick={() => loadScenario(scenario)}
                >
                  Open Scenario
                </button>

                <button
                  className="secondary-button"
                  onClick={() => shareScenario(scenario.id)}
                >
                  🔗 Share Scenario
                </button>

                <button
                  className="secondary-button"
                  onClick={() => downloadPDF(scenario)}
                >
                  📄 Download PDF
                </button>

                <button
                  className="secondary-button"
                  onClick={() => deleteScenario(scenario.id)}
                >
                  Delete
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="recommendation-actions">
        <a href="/workload" className="secondary-button">
          ← Workload Planner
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
