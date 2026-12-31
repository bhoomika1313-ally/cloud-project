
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

type Estimate = {
  success: boolean;
  recommendation: {
    serviceModel: string;
    deploymentModel: string;
  };
  cheapestOption: {
    name: string;
    total: number;
  };
};

export default function Recommendations() {
  const [workload, setWorkload] = useState<Workload | null>(null);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedWorkload = localStorage.getItem("cloudwiseWorkload");
      const savedEstimate = localStorage.getItem("cloudwiseEstimate");

      if (!savedWorkload || !savedEstimate) {
        setError("Please analyse your workload first.");
        return;
      }

      const parsedWorkload: Workload = JSON.parse(savedWorkload);
      const parsedEstimate: Estimate = JSON.parse(savedEstimate);

      if (
        !parsedEstimate.success ||
        !parsedEstimate.recommendation ||
        !parsedEstimate.cheapestOption
      ) {
        setError("Your recommendation data is invalid. Please try again.");
        return;
      }

      setWorkload(parsedWorkload);
      setEstimate(parsedEstimate);
    } catch {
      setError("Unable to load your recommendation.");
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
        <h2>Preparing your recommendations... ☁️</h2>
      </main>
    );
  }

  if (error || !workload || !estimate) {
    return (
      <main className="main">
        <section className="welcome">
          <h1>Let's get started! 💗</h1>
          <p>{error || "No recommendation found."}</p>
          <a href="/workload" className="pink-button">
            Plan Your Workload
          </a>
        </section>
      </main>
    );
  }

  const serviceModel = estimate.recommendation.serviceModel;
  const deploymentModel = estimate.recommendation.deploymentModel;

  const serviceReason =
    serviceModel === "IaaS"
      ? "Your workload requires OS-level control. IaaS gives you control over virtual machines, operating systems and server configuration."
      : "Your workload does not require OS-level control. PaaS provides a managed platform so you can focus on your application.";

  const deploymentReason =
    deploymentModel === "Private Cloud"
      ? "You selected the requirement that your data must stay on campus. A private cloud provides a dedicated environment for your organisation."
      : "Your workload does not have a campus-only data requirement. A public cloud offers flexible resources and easier scaling.";

  return (
    <main className="main recommendation-page">
      <header className="topbar">
        <div>
          <h2>Cloud Recommendations ✨</h2>
          <p>Your personalised cloud infrastructure plan.</p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Your Cloud Match is Ready! 💗</h1>
        <p>
          We analysed your workload using CloudWise's backend
          recommendation engine. Here is the infrastructure we recommend.
        </p>
      </section>

      <section className="recommendation-grid">
        <div className="recommendation-card">
          <div className="recommendation-icon">💻</div>
          <span className="recommendation-tag">SERVICE MODEL</span>
          <h1>{serviceModel}</h1>
          <h3>Why this service model?</h3>
          <p>{serviceReason}</p>
        </div>

        <div className="recommendation-card">
          <div className="recommendation-icon">☁️</div>
          <span className="recommendation-tag">DEPLOYMENT MODEL</span>
          <h1>{deploymentModel}</h1>
          <h3>Why this deployment model?</h3>
          <p>{deploymentReason}</p>
        </div>
      </section>

      <section className="recommendation-details">
        <h2>🌸 Your Workload Summary</h2>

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
          <span>Monthly data transfer</span>
          <strong>{workload.dataOut} GB</strong>
        </div>

        <div className="detail-row">
          <span>Peak traffic</span>
          <strong>{Math.max(...workload.traffic)} requests/second</strong>
        </div>

        <div className="detail-row">
          <span>OS-level control</span>
          <strong>{workload.osControl ? "Required" : "Not required"}</strong>
        </div>

        <div className="detail-row">
          <span>Campus-only data</span>
          <strong>{workload.campusData ? "Yes" : "No"}</strong>
        </div>
      </section>

      <section className="recommendation-details">
        <h2>💸 Cost Insight</h2>

        <p className="muted">Cheapest estimated monthly pricing option</p>

        <h2 style={{ fontSize: "24px", marginTop: "12px" }}>
          {estimate.cheapestOption.name}
        </h2>

        <h1 style={{ color: "#db2777", fontSize: "30px" }}>
          {formatMoney(estimate.cheapestOption.total)}
        </h1>

        <p className="muted">
          Estimated monthly cost based on your submitted workload.
        </p>
      </section>

      <section className="recommendation-details">
        <h2>🧠 How CloudWise Decided</h2>

        <div className="detail-row">
          <span>Service model rule</span>
          <strong>
            {workload.osControl
              ? "OS control required → IaaS"
              : "No OS control required → PaaS"}
          </strong>
        </div>

        <div className="detail-row">
          <span>Deployment model rule</span>
          <strong>
            {workload.campusData
              ? "Campus-only data → Private Cloud"
              : "No campus restriction → Public Cloud"}
          </strong>
        </div>
      </section>

      <div className="recommendation-actions">
        <a href="/cost" className="pink-button">
          View Cost Comparison 💸
        </a>

        <a href="/scaling" className="secondary-button">
          Explore Scaling 📈
        </a>

        <a href="/decisions" className="secondary-button">
          View All Decision Rules
        </a>

        <a href="/workload" className="secondary-button">
          Change Workload
        </a>
      </div>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
