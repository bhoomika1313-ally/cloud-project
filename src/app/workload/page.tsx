
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const templates: Record<string, string> = {
  "College ERP":
    "5,3,2,2,2,5,15,40,80,120,150,130,100,90,110,140,160,100,50,30,15,10,7,5",

  "Food Delivery":
    "2,2,1,1,2,5,10,15,20,25,30,40,50,45,40,55,70,100,150,180,120,60,20,5",

  Custom:
    "5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5",
};

export default function WorkloadPlanner() {
  const router = useRouter();

  const [users, setUsers] = useState("100");
  const [storage, setStorage] = useState("50");
  const [dataOut, setDataOut] = useState("100");

  const [template, setTemplate] = useState("College ERP");
  const [traffic, setTraffic] = useState(templates["College ERP"]);

  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleTemplateChange(value: string) {
    setTemplate(value);
    setTraffic(templates[value]);
    setError("");
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    const values = traffic
      .split(",")
      .map((value) => Number(value.trim()));

    if (
      users.trim() === "" ||
      storage.trim() === "" ||
      dataOut.trim() === "" ||
      !Number.isSafeInteger(Number(users)) ||
      Number(users) < 1 ||
      !Number.isFinite(Number(storage)) ||
      Number(storage) < 0 ||
      !Number.isFinite(Number(dataOut)) ||
      Number(dataOut) < 0
    ) {
      setError("Please enter valid user, storage and data transfer values.");
      setLoading(false);
      return;
    }

    if (
      values.length !== 24 ||
      !values.every(
        (value) =>
          Number.isSafeInteger(value) && value >= 0
      )
    ) {
      setError(
        "Please enter exactly 24 non-negative whole-number traffic values."
      );
      setLoading(false);
      return;
    }

    const workload = {
      users: Number(users),
      storage: Number(storage),
      dataOut: Number(dataOut),
      template,
      traffic: values,
      osControl,
      campusData,
    };

    try {
      // Send workload to our backend API
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(workload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to calculate workload."
        );
      }

      // Save workload and backend estimate
      localStorage.setItem(
        "cloudwiseWorkload",
        JSON.stringify(workload)
      );

      localStorage.setItem(
        "cloudwiseEstimate",
        JSON.stringify(result)
      );

      router.push("/recommendations");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const trafficValues = traffic
    .split(",")
    .map((value) => Number(value.trim()));

  const validTraffic =
    trafficValues.length === 24 &&
    trafficValues.every(
      (value) =>
        Number.isSafeInteger(value) && value >= 0
    );

  return (
    <main className="main workload-page">
      <header className="topbar">
        <div>
          <h2>Workload Planner 🎀</h2>
          <p>
            Tell us about your startup and its cloud requirements.
          </p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Let's plan your cloud! 💗</h1>
        <p>
          Every great cloud setup starts with understanding your workload.
          Fill in the details below to get started.
        </p>
      </section>

      <form className="workload-form" onSubmit={handleSubmit}>
        <h2>🌸 Basic Information</h2>

        <div className="form-grid">
          <label>
            Number of users
            <input
              type="number"
              min="1"
              step="1"
              required
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              placeholder="Example: 800"
            />
            <small>How many people will use your application?</small>
          </label>

          <label>
            Storage required (GB)
            <input
              type="number"
              min="0"
              step="any"
              required
              value={storage}
              onChange={(e) => setStorage(e.target.value)}
              placeholder="Example: 100"
            />
            <small>How much data will your application store?</small>
          </label>

          <label>
            Monthly data transfer out (GB)
            <input
              type="number"
              min="0"
              step="any"
              required
              value={dataOut}
              onChange={(e) => setDataOut(e.target.value)}
              placeholder="Example: 200"
            />
            <small>How much data will users download each month?</small>
          </label>

          <label>
            Workload template
            <select
              value={template}
              onChange={(e) => handleTemplateChange(e.target.value)}
            >
              <option value="College ERP">College ERP</option>
              <option value="Food Delivery">Food Delivery</option>
              <option value="Custom">Custom</option>
            </select>
            <small>Select a ready-made traffic pattern or customise it.</small>
          </label>
        </div>

        <hr />

        <h2>📈 24-Hour Traffic Pattern</h2>

        <p className="form-description">
          Enter expected requests per second for each hour of the day.
          Exactly 24 whole-number values are required.
        </p>

        <label className="full-label">
          Traffic values (requests per second)
          <textarea
            rows={4}
            required
            value={traffic}
            onChange={(e) => {
              setTraffic(e.target.value);
              setError("");
            }}
            placeholder="5,10,15,20,..."
          />
        </label>

        <div className="traffic-preview">
          {validTraffic ? (
            trafficValues.map((value, index) => (
              <div className="traffic-hour" key={index}>
                <span>{String(index).padStart(2, "0")}:00</span>
                <strong>{value}</strong>
              </div>
            ))
          ) : (
            <p>
              Enter exactly 24 valid values to see your hourly preview.
            </p>
          )}
        </div>

        <hr />

        <h2>🔐 Special Requirements</h2>

        <label className="check-option">
          <input
            type="checkbox"
            checked={osControl}
            onChange={(e) => setOsControl(e.target.checked)}
          />
          <span>
            <strong>I need OS-level control</strong>
            <small>
              I want control over the operating system and server configuration.
            </small>
          </span>
        </label>

        <label className="check-option">
          <input
            type="checkbox"
            checked={campusData}
            onChange={(e) => setCampusData(e.target.checked)}
          />
          <span>
            <strong>My data must stay on campus</strong>
            <small>
              My application data must remain within campus infrastructure.
            </small>
          </span>
        </label>

        {error && <p className="form-error">⚠️ {error}</p>}

        <button
          type="submit"
          className="pink-button submit-button"
          disabled={loading}
        >
          {loading ? "Analysing your workload... ☁️" : "Analyse My Workload ✨"}
        </button>
      </form>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
