
const traffic = [35, 55, 42, 75, 60, 90, 48, 70, 55, 85, 65, 95];

export default function Home() {
  const menu = [
    { href: "/", icon: "🏠", label: "Overview" },
    { href: "/workload", icon: "🎀", label: "Workload Planner" },
    { href: "/recommendations", icon: "💗", label: "Recommendations" },
    { href: "/cost", icon: "💸", label: "Cost Estimator" },
    { href: "/scaling", icon: "📈", label: "Scaling Simulator" },
    { href: "/decisions", icon: "✨", label: "How We Decide" },
    { href: "/saved", icon: "🧁", label: "Saved Scenarios" },
    { href: "/compare", icon: "⚖️", label: "Compare Scenarios" },
    { href: "/breakeven", icon: "⏳", label: "Break-Even Analysis" },
    { href: "/mixed-plan", icon: "💎", label: "Mixed Cloud Plan" },
  ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="logo">
          ☁ Cloud<span>Wise</span>
        </div>

        <p className="nav-title">MAIN MENU</p>

        {menu.map((item) => (
          <a
            href={item.href}
            key={item.href}
            className={`nav-item ${item.href === "/" ? "active" : ""}`}
          >
            {item.icon} {item.label}
          </a>
        ))}

        <br />

        <p className="nav-title">YOUR CLOUD SPACE</p>
        <div className="muted">
          ☁ Your ideas, running in the cloud!
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Your cloud journey starts here ✨</p>
          </div>
          <div className="profile">🎀 My Workspace</div>
        </header>

        <section className="welcome">
          <h1>Hey there, Cloud Explorer! ☁️</h1>
          <p>
            Ready to find the perfect cloud solution for your
            startup? Let's make your infrastructure smarter
            and your costs lower.
          </p>
          <a href="/workload" className="pink-button">
            Get Started ✨
          </a>
        </section>

        <h2 className="section-heading">
          Your Cloud Overview 💗
        </h2>

        <section className="stats">
          <div className="stat-card">
            <div className="emoji">☁️</div>
            <p className="muted">Cloud Models</p>
            <h2>3</h2>
            <p className="muted">IaaS · PaaS · SaaS</p>
          </div>

          <div className="stat-card">
            <div className="emoji">💰</div>
            <p className="muted">Cost Estimates</p>
            <h2>5</h2>
            <p className="muted">Available pricing options</p>
          </div>

          <div className="stat-card">
            <div className="emoji">📊</div>
            <p className="muted">Traffic Hours</p>
            <h2>24</h2>
            <p className="muted">Hourly traffic simulation</p>
          </div>
        </section>

        <h2 className="section-heading">
          Your Cloud Activity 🌸
        </h2>

        <section className="content-grid">
          <div className="chart-card">
            <h3>Traffic Overview</h3>
            <p className="muted">Sample traffic distribution</p>

            <div className="chart">
              {traffic.map((height, index) => (
                <div
                  key={index}
                  className="bar"
                  style={{ height: `${height}%` }}
                  title={`Traffic level ${height}%`}
                />
              ))}
            </div>

            <div className="chart-labels">
              <span>Morning</span>
              <span>Afternoon</span>
              <span>Evening</span>
              <span>Night</span>
            </div>
          </div>

          <div>
            <h3>Quick Actions ✨</h3>

            <a href="/workload" className="action-card">
              🎀 <strong>Plan Workload</strong>
              <p>Tell us about your startup</p>
            </a>

            <a href="/cost" className="action-card">
              💸 <strong>Calculate Costs</strong>
              <p>Explore cloud pricing</p>
            </a>

            <a href="/scaling" className="action-card">
              📈 <strong>Simulate Scaling</strong>
              <p>Understand traffic changes</p>
            </a>

            <a href="/compare" className="action-card">
              ⚖️ <strong>Compare Scenarios</strong>
              <p>Compare two saved workloads</p>
            </a>

            <a href="/breakeven" className="action-card">
              ⏳ <strong>Break-Even Analysis</strong>
              <p>Compare long-term cloud costs</p>
            </a>

            <a href="/mixed-plan" className="action-card">
              💎 <strong>Mixed Cloud Plan</strong>
              <p>Find a cheaper cloud combination</p>
            </a>
          </div>
        </section>

        <footer className="footer">
          Made with 💗 and a little cloud magic · CloudWise 2026
        </footer>
      </main>
    </div>
  );
}
