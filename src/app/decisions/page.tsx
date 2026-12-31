
export default function DecisionsPage() {
  const rules = [
    {
      number: "01",
      icon: "🖥️",
      title: "Operating System Control",
      condition: "User requires OS-level control",
      result: "IaaS",
      explanation:
        "Infrastructure as a Service provides virtual machines and greater control over the operating system, software and server configuration.",
    },
    {
      number: "02",
      icon: "☁️",
      title: "Managed Infrastructure",
      condition: "User does not require OS-level control",
      result: "PaaS",
      explanation:
        "Platform as a Service manages the underlying infrastructure so developers can focus on building and running their applications.",
    },
    {
      number: "03",
      icon: "🔐",
      title: "Campus Data Requirement",
      condition: "Data must stay on campus",
      result: "Private Cloud",
      explanation:
        "A private cloud provides a dedicated environment with greater control over infrastructure and data location.",
    },
    {
      number: "04",
      icon: "🌍",
      title: "Flexible Data Location",
      condition: "No campus-only data requirement",
      result: "Public Cloud",
      explanation:
        "A public cloud offers flexible resources, convenient scaling and reduced infrastructure-management responsibility.",
    },
    {
      number: "05",
      icon: "📈",
      title: "Traffic Analysis",
      condition: "24 hourly traffic values are provided",
      result: "Scaling Simulation",
      explanation:
        "CloudWise calculates required instances using traffic, instance capacity and a 70% target utilisation.",
    },
    {
      number: "06",
      icon: "💸",
      title: "Cost Analysis",
      condition: "User, storage and data-transfer details are provided",
      result: "Monthly Cost Comparison",
      explanation:
        "CloudWise compares compute, storage and data-transfer costs across the available cloud and on-premise options.",
    },
  ];

  return (
    <main className="main recommendation-page">
      <header className="topbar">
        <div>
          <h2>How We Decide ✨</h2>
          <p>Understand the logic behind every CloudWise recommendation.</p>
        </div>
        <div className="profile">☁ CloudWise</div>
      </header>

      <section className="welcome">
        <h1>Behind the cloud magic! 💗</h1>
        <p>
          CloudWise uses transparent, rule-based decisions.
          Every recommendation is based on the workload details
          entered by the user.
        </p>
      </section>

      <h2 className="section-heading">Our Decision Rules 🌸</h2>

      <div className="recommendation-grid">
        {rules.map((rule) => (
          <section className="recommendation-card" key={rule.number}>
            <div className="recommendation-icon">{rule.icon}</div>
            <span className="recommendation-tag">
              RULE {rule.number}
            </span>

            <h3 style={{ marginTop: 18 }}>{rule.title}</h3>

            <p>
              <strong>Condition:</strong> {rule.condition}
            </p>

            <p>
              <strong>Result:</strong>{" "}
              <span style={{ color: "#be185d", fontWeight: "bold" }}>
                {rule.result}
              </span>
            </p>

            <hr />

            <p>{rule.explanation}</p>
          </section>
        ))}
      </div>

      <section className="recommendation-details">
        <h2>⚙️ Fixed System Parameters</h2>

        <div className="detail-row">
          <span>Target utilisation</span>
          <strong>70%</strong>
        </div>

        <div className="detail-row">
          <span>Minimum instances</span>
          <strong>1</strong>
        </div>

        <div className="detail-row">
          <span>Scale-up delay</span>
          <strong>1 hour</strong>
        </div>

        <div className="detail-row">
          <span>Simulation period</span>
          <strong>24 hours</strong>
        </div>

        <div className="detail-row">
          <span>Billing period</span>
          <strong>30 days / 720 hours</strong>
        </div>
      </section>

      <section className="recommendation-details">
        <h2>🧮 Instance Calculation Formula</h2>

        <p className="muted" style={{ lineHeight: 1.8 }}>
          Required instances are calculated using:
        </p>

        <div
          style={{
            background: "#fff0f7",
            padding: 20,
            borderRadius: 12,
            marginTop: 15,
            color: "#be185d",
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          Instances = Ceiling (Requests per second / (Instance
          capacity × 0.70))
        </div>

        <p className="muted" style={{ marginTop: 15 }}>
          The result can never be less than the minimum of one
          instance.
        </p>
      </section>

      <section className="recommendation-details">
        <h2>💗 Our Approach</h2>
        <p style={{ color: "#806579", lineHeight: 1.8 }}>
          CloudWise aims to make cloud decisions understandable
          rather than treating recommendations as a black box.
          We use workload requirements, fixed system parameters
          and the ABES Cloud rate card to explain our results.
        </p>
      </section>

      <div className="recommendation-actions">
        <a href="/recommendations" className="secondary-button">
          ← Recommendations
        </a>
        <a href="/workload" className="pink-button">
          Analyse My Workload
        </a>
      </div>

      <footer className="footer">
        Made with 💗 and a little cloud magic · CloudWise 2026
      </footer>
    </main>
  );
}
