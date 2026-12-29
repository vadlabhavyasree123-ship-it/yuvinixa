import React, { useMemo, useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Home");

  const [points, setPoints] = useState(120);

  const [earnings, setEarnings] = useState(850);

  const [skillScore, setSkillScore] = useState(72);

  const [impactScore, setImpactScore] = useState(64);

  const [streak] = useState(7);

  const [incidents, setIncidents] = useState([
    {
      id: 1,
      type: "Pothole",
      location: "Main Road",
      status: "Verified",
    },
    {
      id: 2,
      type: "Traffic Issue",
      location: "College Road",
      status: "Pending",
    },
  ]);

  const [opportunities, setOpportunities] = useState([
    {
      id: 1,
      title: "Local Business Survey",
      category: "Paid Task",
      location: "Kurnool",
      payment: 300,
      duration: "2 hours",
      skill: "Basic Data Collection",
      match: 94,
      status: "Available",
      organization: "District Development Program",
    },
    {
      id: 2,
      title: "Digital Literacy Assistance",
      category: "Community Work",
      location: "Village Center",
      payment: 450,
      duration: "3 hours",
      skill: "Communication",
      match: 88,
      status: "Available",
      organization: "Community Development Program",
    },
    {
      id: 3,
      title: "Student Content Assistant",
      category: "Skill Work",
      location: "Remote",
      payment: 800,
      duration: "4 hours",
      skill: "Content & Digital Skills",
      match: 82,
      status: "Available",
      organization: "YUVNIXA Partner",
    },
    {
      id: 4,
      title: "Water Point Verification",
      category: "Government Task",
      location: "Rural Area",
      payment: 500,
      duration: "3 hours",
      skill: "Field Survey",
      match: 91,
      status: "Available",
      organization: "Public Infrastructure Program",
    },
  ]);

  const [myWork, setMyWork] = useState([
    {
      id: 101,
      title: "Road Safety Survey",
      category: "Community",
      payment: 250,
      status: "Verified",
      progress: 100,
    },
    {
      id: 102,
      title: "Local Shop Survey",
      category: "Paid Task",
      payment: 300,
      status: "In Progress",
      progress: 60,
    },
  ]);

  const [form, setForm] = useState({
    type: "",
    location: "",
    description: "",
  });

  const [assessmentScore, setAssessmentScore] = useState(null);

  const totalVerified = incidents.filter(
    (item) => item.status === "Verified"
  ).length;

  const approvedWork = myWork.filter(
    (item) => item.status === "Verified"
  ).length;

  const availableOpportunities = opportunities.filter(
    (item) => item.status === "Available"
  ).length;

  const totalOpportunityValue = useMemo(() => {
    return opportunities
      .filter((item) => item.status === "Available")
      .reduce((sum, item) => sum + item.payment, 0);
  }, [opportunities]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function reportIncident(e) {
    e.preventDefault();

    if (!form.type || !form.location) {
      alert("Please enter issue type and location.");
      return;
    }

    const newIncident = {
      id: Date.now(),
      type: form.type,
      location: form.location,
      status: "Pending",
    };

    setIncidents((previous) => [newIncident, ...previous]);

    setPoints((previous) => previous + 10);

    setImpactScore((previous) => Math.min(previous + 2, 100));

    setForm({
      type: "",
      location: "",
      description: "",
    });

    alert(
      "Report submitted successfully.\n\nVerification status: Pending\nCommunity points: +10"
    );

    setActivePage("Home");
  }

  function acceptOpportunity(opportunity) {
    setOpportunities((previous) =>
      previous.map((item) =>
        item.id === opportunity.id
          ? { ...item, status: "Accepted" }
          : item
      )
    );

    setMyWork((previous) => [
      {
        id: Date.now(),
        title: opportunity.title,
        category: opportunity.category,
        payment: opportunity.payment,
        status: "In Progress",
        progress: 20,
      },
      ...previous,
    ]);

    alert(
      `Opportunity accepted!\n\n${opportunity.title}\nPotential earnings: ₹${opportunity.payment}\n\nComplete the task and submit evidence for verification.`
    );

    setActivePage("My Work");
  }

  function completeWork(workId) {
    setMyWork((previous) =>
      previous.map((work) =>
        work.id === workId
          ? {
              ...work,
              status: "Verification",
              progress: 100,
            }
          : work
      )
    );

    alert(
      "Work submitted for verification.\n\nGPS/location evidence, timestamp and task evidence will be checked before payment approval."
    );
  }

  function verifyWork(workId) {
    const work = myWork.find((item) => item.id === workId);

    if (!work) return;

    setMyWork((previous) =>
      previous.map((item) =>
        item.id === workId
          ? {
              ...item,
              status: "Verified",
              progress: 100,
            }
          : item
      )
    );

    setEarnings((previous) => previous + work.payment);

    setPoints((previous) => previous + 25);

    setSkillScore((previous) => Math.min(previous + 3, 100));

    setImpactScore((previous) => Math.min(previous + 4, 100));

    alert(
      `Work verified successfully!\n\n₹${work.payment} added to approved earnings.\n+25 contribution points.\nSkill Passport updated.`
    );
  }

  function runAssessment() {
    const score = Math.floor(Math.random() * 21) + 75;

    setAssessmentScore(score);

    setSkillScore((previous) =>
      Math.min(Math.round((previous + score) / 2), 100)
    );

    alert(
      `Assessment completed.\n\nScore: ${score}%\nYour opportunity matching profile has been updated.`
    );
  }

  function logout() {
    alert("Demo session ended.");
  }

  function goTo(page) {
    setActivePage(page);
  }

  function getStatusClass(status) {
    if (status === "Verified" || status === "Approved") {
      return "status status-verified";
    }

    if (status === "Verification") {
      return "status status-review";
    }

    if (status === "In Progress" || status === "Accepted") {
      return "status status-progress";
    }

    return "status status-pending";
  }

  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">

        <div className="logo">
          <div className="logo-icon">Y</div>
          <span>YUVNIXA</span>
        </div>

        <div className="header-right">

          <div className="points">
            ⭐ {points} Points
          </div>

          <div className="earnings-mini">
            ₹{earnings}
          </div>

          <div className="profile">
            B
          </div>

        </div>

      </header>

      <main className="main">

        {/* WELCOME */}
        <section className="welcome">

          <div>
            <h1>Welcome to YUVNIXA 👋</h1>

            <p>
              Your skills, your work, your earnings and your community impact
              in one trusted platform.
            </p>
          </div>

          <div className="welcome-badge">
            <span>●</span> Verified Contribution Network
          </div>

        </section>

        {/* NAVIGATION */}
        <nav className="nav">

          <button
            className={activePage === "Home" ? "active" : ""}
            onClick={() => goTo("Home")}
          >
            🏠 Home
          </button>

          <button
            className={activePage === "Opportunities" ? "active" : ""}
            onClick={() => goTo("Opportunities")}
          >
            💼 Opportunities
          </button>

          <button
            className={activePage === "My Work" ? "active" : ""}
            onClick={() => goTo("My Work")}
          >
            📋 My Work
          </button>

          <button
            className={activePage === "Earnings" ? "active" : ""}
            onClick={() => goTo("Earnings")}
          >
            💰 Earnings
          </button>

          <button
            className={activePage === "Skills" ? "active" : ""}
            onClick={() => goTo("Skills")}
          >
            🎓 Skill Passport
          </button>

          <button
            className={activePage === "Impact" ? "active" : ""}
            onClick={() => goTo("Impact")}
          >
            🌱 Impact
          </button>

          <button
            className={activePage === "Report" ? "active" : ""}
            onClick={() => goTo("Report")}
          >
            📢 Report
          </button>

          <button
            className={activePage === "Rewards" ? "active" : ""}
            onClick={() => goTo("Rewards")}
          >
            🏆 Rewards
          </button>

          <button
            className={activePage === "Government" ? "active" : ""}
            onClick={() => goTo("Government")}
          >
            🏛 Government
          </button>

          <button
            className={activePage === "About" ? "active" : ""}
            onClick={() => goTo("About")}
          >
            ℹ️ About
          </button>

          <button onClick={logout}>
            Logout
          </button>

        </nav>

        {/* HOME */}
        {activePage === "Home" && (
          <>

            {/* STATS */}
            <section className="stats">

              <div className="stat-card">
                <h3>Available Opportunities</h3>

                <div className="stat-value">
                  {availableOpportunities}
                </div>

                <div className="stat-label">
                  Work available for you
                </div>
              </div>

              <div className="stat-card">
                <h3>Approved Earnings</h3>

                <div className="stat-value">
                  ₹{earnings}
                </div>

                <div className="stat-label">
                  Verified work earnings
                </div>
              </div>

              <div className="stat-card">
                <h3>Skill Score</h3>

                <div className="stat-value">
                  {skillScore}%
                </div>

                <div className="stat-label">
                  Verified capability
                </div>
              </div>

              <div className="stat-card">
                <h3>Impact Score</h3>

                <div className="stat-value">
                  {impactScore}
                </div>

                <div className="stat-label">
                  Community contribution
                </div>
              </div>

            </section>

            {/* CORE FLOW */}
            <div className="card">

              <div className="card-header">

                <div>
                  <h2>YUVNIXA Contribution Pipeline</h2>

                  <p>
                    Convert verified work into earnings, skills and measurable
                    impact.
                  </p>
                </div>

              </div>

              <div className="pipeline">

                <div className="pipeline-step">
                  <span>1</span>
                  <strong>Discover</strong>
                  <small>Find suitable work</small>
                </div>

                <div className="pipeline-arrow">→</div>

                <div className="pipeline-step">
                  <span>2</span>
                  <strong>AI Match</strong>
                  <small>Check suitability</small>
                </div>

                <div className="pipeline-arrow">→</div>

                <div className="pipeline-step">
                  <span>3</span>
                  <strong>Work</strong>
                  <small>Complete task</small>
                </div>

                <div className="pipeline-arrow">→</div>

                <div className="pipeline-step">
                  <span>4</span>
                  <strong>Verify</strong>
                  <small>Validate evidence</small>
                </div>

                <div className="pipeline-arrow">→</div>

                <div className="pipeline-step">
                  <span>5</span>
                  <strong>Earn</strong>
                  <small>Approve payment</small>
                </div>

              </div>

            </div>

            <div className="content-grid">

              {/* LEFT */}
              <div>

                {/* TOP OPPORTUNITY */}
                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>Recommended For You</h2>

                      <p>
                        Opportunities ranked using your skills, location and
                        previous verified work.
                      </p>
                    </div>

                    <button
                      className="btn btn-primary"
                      onClick={() => goTo("Opportunities")}
                    >
                      View All
                    </button>

                  </div>

                  <div className="opportunity-list">

                    {opportunities.slice(0, 3).map((item) => (

                      <div
                        className="opportunity-item"
                        key={item.id}
                      >

                        <div className="opportunity-main">

                          <div className="opportunity-icon">
                            💼
                          </div>

                          <div>

                            <h3>{item.title}</h3>

                            <p>
                              {item.organization} • {item.location}
                            </p>

                            <div className="opportunity-tags">

                              <span>{item.category}</span>

                              <span>{item.duration}</span>

                              <span>{item.skill}</span>

                            </div>

                          </div>

                        </div>

                        <div className="opportunity-side">

                          <strong>
                            ₹{item.payment}
                          </strong>

                          <span className="match-score">
                            {item.match}% Match
                          </span>

                        </div>

                      </div>

                    ))}

                  </div>

                </div>

                {/* RECENT WORK */}
                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>My Recent Work</h2>

                      <p>
                        Track your current and verified contributions.
                      </p>
                    </div>

                    <button
                      className="btn btn-secondary"
                      onClick={() => goTo("My Work")}
                    >
                      Open Work
                    </button>

                  </div>

                  <div className="incident-list">

                    {myWork.slice(0, 3).map((work) => (

                      <div
                        className="incident-item"
                        key={work.id}
                      >

                        <div className="incident-info">

                          <div className="incident-icon">
                            📋
                          </div>

                          <div>

                            <h4>{work.title}</h4>

                            <p>
                              {work.category} • ₹{work.payment}
                            </p>

                          </div>

                        </div>

                        <span className={getStatusClass(work.status)}>
                          {work.status}
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

                {/* QUICK ACTIONS */}
                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>Quick Actions</h2>

                      <p>
                        Start building your verified contribution profile.
                      </p>
                    </div>

                  </div>

                  <div className="quick-actions">

                    <button
                      className="quick-action"
                      onClick={() => goTo("Opportunities")}
                    >

                      <div className="quick-action-icon">
                        💼
                      </div>

                      <h4>Find Work</h4>

                      <p>
                        Discover jobs, paid tasks and local opportunities.
                      </p>

                    </button>

                    <button
                      className="quick-action"
                      onClick={() => goTo("Skills")}
                    >

                      <div className="quick-action-icon">
                        🎓
                      </div>

                      <h4>Build Skills</h4>

                      <p>
                        Complete assessments and strengthen your Skill Passport.
                      </p>

                    </button>

                    <button
                      className="quick-action"
                      onClick={() => goTo("Report")}
                    >

                      <div className="quick-action-icon">
                        📢
                      </div>

                      <h4>Help Community</h4>

                      <p>
                        Report useful civic information and local issues.
                      </p>

                    </button>

                    <button
                      className="quick-action"
                      onClick={() => goTo("Earnings")}
                    >

                      <div className="quick-action-icon">
                        💰
                      </div>

                      <h4>View Earnings</h4>

                      <p>
                        Track verified and approved work payments.
                      </p>

                    </button>

                  </div>

                </div>

              </div>

              {/* RIGHT */}
              <div>

                <div className="reward-card">

                  <div className="reward-icon">
                    ⭐
                  </div>

                  <h2>Contribution Champion</h2>

                  <p>
                    Your verified work is building a stronger profile.
                  </p>

                  <div className="streak">

                    <div className="streak-number">
                      🔥 {streak}
                    </div>

                    <div className="streak-text">
                      Day activity streak
                    </div>

                  </div>

                  <div className="progress-container">

                    <div className="progress-top">
                      <span>Next Level</span>
                      <span>{points}/200</span>
                    </div>

                    <div className="progress">

                      <div
                        className="progress-bar"
                        style={{
                          width: `${Math.min(
                            (points / 200) * 100,
                            100
                          )}%`,
                        }}
                      ></div>

                    </div>

                  </div>

                </div>

                <div className="card side-card">

                  <h3>AI Opportunity Match</h3>

                  <div className="score-circle">
                    94%
                  </div>

                  <p>
                    Your profile currently matches strongly with local survey
                    and digital assistance opportunities.
                  </p>

                  <button
                    className="btn btn-primary full-btn"
                    onClick={() => goTo("Opportunities")}
                  >
                    Explore Matches
                  </button>

                </div>

                <div className="card side-card">

                  <h3>Trust & Verification</h3>

                  <div className="verification-row">
                    <span>Identity</span>
                    <strong>✓ Verified</strong>
                  </div>

                  <div className="verification-row">
                    <span>Work History</span>
                    <strong>{approvedWork} verified</strong>
                  </div>

                  <div className="verification-row">
                    <span>Community Reports</span>
                    <strong>{totalVerified} verified</strong>
                  </div>

                </div>

              </div>

            </div>

          </>
        )}

        {/* OPPORTUNITIES */}
        {activePage === "Opportunities" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>Opportunities</h2>

                <p>
                  Work that matches your skills, location and availability.
                </p>
              </div>

              <div className="available-value">
                ₹{totalOpportunityValue} available
              </div>

            </div>

            <div className="opportunity-grid">

              {opportunities.map((item) => (

                <div
                  className="card opportunity-card"
                  key={item.id}
                >

                  <div className="opportunity-card-top">

                    <span className="category-label">
                      {item.category}
                    </span>

                    <span className="match-score">
                      {item.match}% Match
                    </span>

                  </div>

                  <div className="large-opportunity-icon">
                    💼
                  </div>

                  <h2>{item.title}</h2>

                  <p className="muted">
                    {item.organization}
                  </p>

                  <div className="detail-list">

                    <div>
                      <span>📍 Location</span>
                      <strong>{item.location}</strong>
                    </div>

                    <div>
                      <span>⏱ Duration</span>
                      <strong>{item.duration}</strong>
                    </div>

                    <div>
                      <span>🎓 Required Skill</span>
                      <strong>{item.skill}</strong>
                    </div>

                    <div>
                      <span>💰 Payment</span>
                      <strong>₹{item.payment}</strong>
                    </div>

                  </div>

                  <div className="match-box">

                    <strong>
                      AI Match: {item.match}%
                    </strong>

                    <p>
                      Based on your skill profile, previous work and
                      opportunity requirements.
                    </p>

                  </div>

                  {item.status === "Available" ? (

                    <button
                      className="btn btn-primary full-btn"
                      onClick={() => acceptOpportunity(item)}
                    >
                      Accept Opportunity
                    </button>

                  ) : (

                    <button
                      className="btn btn-secondary full-btn"
                      disabled
                    >
                      {item.status}
                    </button>

                  )}

                </div>

              ))}

            </div>

          </div>

        )}

        {/* MY WORK */}
        {activePage === "My Work" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>My Work</h2>

                <p>
                  Complete work and submit it for verification before payment.
                </p>
              </div>

            </div>

            <div className="card">

              <div className="verification-flow">

                <div className="verification-step active-step">
                  <span>1</span>
                  <strong>Assigned</strong>
                </div>

                <div className="flow-line"></div>

                <div className="verification-step active-step">
                  <span>2</span>
                  <strong>Completed</strong>
                </div>

                <div className="flow-line"></div>

                <div className="verification-step active-step">
                  <span>3</span>
                  <strong>Verified</strong>
                </div>

                <div className="flow-line"></div>

                <div className="verification-step">
                  <span>4</span>
                  <strong>Payment</strong>
                </div>

              </div>

            </div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Work Records</h2>

                  <p>
                    Transparent status for every contribution.
                  </p>
                </div>

              </div>

              <div className="work-list">

                {myWork.map((work) => (

                  <div
                    className="work-card"
                    key={work.id}
                  >

                    <div className="work-main">

                      <div className="incident-icon">
                        📋
                      </div>

                      <div>

                        <h3>{work.title}</h3>

                        <p>
                          {work.category} • ₹{work.payment}
                        </p>

                      </div>

                    </div>

                    <div className="work-progress">

                      <div className="progress-top">
                        <span>Completion</span>
                        <span>{work.progress}%</span>
                      </div>

                      <div className="progress">

                        <div
                          className="progress-bar"
                          style={{
                            width: `${work.progress}%`,
                          }}
                        ></div>

                      </div>

                    </div>

                    <div className="work-actions">

                      <span className={getStatusClass(work.status)}>
                        {work.status}
                      </span>

                      {work.status === "In Progress" && (

                        <button
                          className="btn btn-primary"
                          onClick={() => completeWork(work.id)}
                        >
                          Submit for Verification
                        </button>

                      )}

                      {work.status === "Verification" && (

                        <button
                          className="btn btn-success"
                          onClick={() => verifyWork(work.id)}
                        >
                          Demo Verify
                        </button>

                      )}

                      {work.status === "Verified" && (

                        <span className="approved-text">
                          ✓ Payment Approved
                        </span>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            </div>

          </div>

        )}

        {/* EARNINGS */}
        {activePage === "Earnings" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>Earnings</h2>

                <p>
                  Transparent tracking of approved work payments.
                </p>
              </div>

            </div>

            <section className="stats">

              <div className="stat-card">
                <h3>Total Approved</h3>
                <div className="stat-value">₹{earnings}</div>
                <div className="stat-label">Verified earnings</div>
              </div>

              <div className="stat-card">
                <h3>Pending</h3>
                <div className="stat-value">₹300</div>
                <div className="stat-label">Awaiting verification</div>
              </div>

              <div className="stat-card">
                <h3>This Month</h3>
                <div className="stat-value">₹850</div>
                <div className="stat-label">Current period</div>
              </div>

              <div className="stat-card">
                <h3>Transactions</h3>
                <div className="stat-value">4</div>
                <div className="stat-label">Work payments</div>
              </div>

            </section>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Payment Journey</h2>

                  <p>
                    YUVNIXA does not release payment before work verification.
                  </p>
                </div>

              </div>

              <div className="payment-flow">

                <div className="payment-box">
                  <span>Work completed</span>
                  <strong>✓</strong>
                </div>

                <div>→</div>

                <div className="payment-box">
                  <span>Evidence checked</span>
                  <strong>✓</strong>
                </div>

                <div>→</div>

                <div className="payment-box">
                  <span>Organization approved</span>
                  <strong>✓</strong>
                </div>

                <div>→</div>

                <div className="payment-box">
                  <span>Payment released</span>
                  <strong>₹{earnings}</strong>
                </div>

              </div>

            </div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Important</h2>

                  <p>
                    Real deployment would connect this approval record to a
                    compliant bank/UPI/payment infrastructure.
                  </p>

                </div>

              </div>

              <div className="notice">
                <strong>Payment transparency:</strong>

                <p>
                  Every earning should show the payer, amount, verification
                  status, approval time and payment status. This prototype
                  simulates the process.
                </p>
              </div>

            </div>

          </div>

        )}

        {/* SKILL PASSPORT */}
        {activePage === "Skills" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>Skill Passport</h2>

                <p>
                  A verified record of what you can do, not just what your
                  resume says.
                </p>
              </div>

              <div className="available-value">
                {skillScore}% Skill Score
              </div>

            </div>

            <div className="content-grid">

              <div>

                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>Verified Skills</h2>

                      <p>
                        Skills strengthened through assessments and completed
                        work.
                      </p>
                    </div>

                  </div>

                  <div className="skill-list">

                    <div className="skill-row">
                      <span>Data Collection</span>
                      <strong>92%</strong>
                    </div>

                    <div className="skill-row">
                      <span>Communication</span>
                      <strong>86%</strong>
                    </div>

                    <div className="skill-row">
                      <span>Digital Literacy</span>
                      <strong>81%</strong>
                    </div>

                    <div className="skill-row">
                      <span>Community Participation</span>
                      <strong>88%</strong>
                    </div>

                  </div>

                </div>

                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>Assessment</h2>

                      <p>
                        Complete a basic screening assessment to improve
                        opportunity matching.
                      </p>
                    </div>

                  </div>

                  {assessmentScore !== null && (

                    <div className="assessment-result">
                      Latest assessment: <strong>{assessmentScore}%</strong>
                    </div>

                  )}

                  <button
                    className="btn btn-primary"
                    onClick={runAssessment}
                  >
                    Start Assessment
                  </button>

                </div>

              </div>

              <div>

                <div className="reward-card">

                  <div className="reward-icon">
                    🎓
                  </div>

                  <h2>{skillScore}%</h2>

                  <p>
                    Current Skill Score
                  </p>

                  <div className="progress-container">

                    <div className="progress">

                      <div
                        className="progress-bar"
                        style={{
                          width: `${skillScore}%`,
                        }}
                      ></div>

                    </div>

                  </div>

                </div>

                <div className="card side-card">

                  <h3>How it grows</h3>

                  <p>
                    Assessments + verified work + employer feedback can
                    continuously strengthen your Skill Passport.
                  </p>

                </div>

              </div>

            </div>

          </div>

        )}

        {/* IMPACT */}
        {activePage === "Impact" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>My Impact</h2>

                <p>
                  Measure how your work contributes to people and communities.
                </p>
              </div>

            </div>

            <section className="stats">

              <div className="stat-card">
                <h3>Impact Score</h3>
                <div className="stat-value">{impactScore}</div>
                <div className="stat-label">Contribution index</div>
              </div>

              <div className="stat-card">
                <h3>Verified Work</h3>
                <div className="stat-value">{approvedWork}</div>
                <div className="stat-label">Completed contributions</div>
              </div>

              <div className="stat-card">
                <h3>Reports Verified</h3>
                <div className="stat-value">{totalVerified}</div>
                <div className="stat-label">Community reports</div>
              </div>

              <div className="stat-card">
                <h3>Points</h3>
                <div className="stat-value">{points}</div>
                <div className="stat-label">Contribution points</div>
              </div>

            </section>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Contribution Record</h2>

                  <p>
                    Your profile combines economic and social contribution.
                  </p>
                </div>

              </div>

              <div className="impact-grid">

                <div className="impact-box">
                  <span>💼</span>
                  <strong>{approvedWork}</strong>
                  <small>Verified Work</small>
                </div>

                <div className="impact-box">
                  <span>📢</span>
                  <strong>{incidents.length}</strong>
                  <small>Community Reports</small>
                </div>

                <div className="impact-box">
                  <span>💰</span>
                  <strong>₹{earnings}</strong>
                  <small>Verified Earnings</small>
                </div>

                <div className="impact-box">
                  <span>🎓</span>
                  <strong>{skillScore}%</strong>
                  <small>Skill Capability</small>
                </div>

              </div>

            </div>

          </div>

        )}

        {/* REPORT */}
        {activePage === "Report" && (

          <div className="card">

            <div className="card-header">

              <div>
                <h2>Report a Community Issue</h2>

                <p>
                  Help improve safety and public infrastructure in your area.
                </p>
              </div>

            </div>

            <div className="notice">
              <strong>Important:</strong>

              <p>
                Normal civic reports are not automatically paid. Authorized
                and funded tasks are separately marked as paid opportunities.
              </p>

            </div>

            <form onSubmit={reportIncident}>

              <div className="form-group">

                <label>Issue Type</label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >

                  <option value="">
                    Select issue
                  </option>

                  <option value="Pothole">
                    Pothole
                  </option>

                  <option value="Road Damage">
                    Road Damage
                  </option>

                  <option value="Traffic Issue">
                    Traffic Issue
                  </option>

                  <option value="Street Light">
                    Street Light
                  </option>

                  <option value="Waterlogging">
                    Waterlogging
                  </option>

                  <option value="Accident">
                    Accident
                  </option>

                  <option value="Water Supply">
                    Water Supply
                  </option>

                  <option value="Garbage">
                    Garbage / Waste
                  </option>

                </select>

              </div>

              <div className="form-group">

                <label>Location</label>

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter village, ward, road or landmark"
                />

              </div>

              <div className="form-group">

                <label>Description</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the issue"
                ></textarea>

              </div>

              <button
                type="submit"
                className="btn btn-primary"
              >
                Submit for Verification
              </button>

            </form>

          </div>

        )}

        {/* REWARDS */}
        {activePage === "Rewards" && (

          <div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Your Contribution Rewards</h2>

                  <p>
                    Points represent contribution activity and are separate
                    from monetary earnings.
                  </p>
                </div>

              </div>

              <div className="reward-card">

                <div className="reward-icon">
                  ⭐
                </div>

                <h2>{points} Points</h2>

                <p>
                  Build points through verified community participation and
                  completed work.
                </p>

                <div className="streak">

                  <div className="streak-number">
                    🔥 {streak} Days
                  </div>

                  <div className="streak-text">
                    Current activity streak
                  </div>

                </div>

              </div>

            </div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Contribution Levels</h2>

                  <p>
                    Your progress is based on verified activity.
                  </p>
                </div>

              </div>

              <div className="level-list">

                <div className="level-row">
                  <span>🌱 Community Starter</span>
                  <strong>0–100</strong>
                </div>

                <div className="level-row">
                  <span>⭐ Contribution Champion</span>
                  <strong>101–200</strong>
                </div>

                <div className="level-row">
                  <span>🏆 Impact Leader</span>
                  <strong>201+</strong>
                </div>

              </div>

            </div>

          </div>

        )}

        {/* GOVERNMENT */}
        {activePage === "Government" && (

          <div>

            <div className="page-heading">

              <div>
                <h2>Government & Public Programs</h2>

                <p>
                  A future-ready execution layer for authorized employment and
                  community programs.
                </p>
              </div>

              <div className="government-badge">
                Government Ready Architecture
              </div>

            </div>

            <div className="content-grid">

              <div>

                <div className="card">

                  <div className="card-header">

                    <div>
                      <h2>Example Public Programs</h2>

                      <p>
                        Opportunities can be published by authorized
                        organizations.
                      </p>
                    </div>

                  </div>

                  <div className="program-list">

                    <div className="program-item">

                      <div className="incident-icon">
                        💧
                      </div>

                      <div>
                        <h4>Water Point Verification</h4>
                        <p>Verify public water infrastructure.</p>
                      </div>

                      <span className="status status-progress">
                        Active
                      </span>

                    </div>

                    <div className="program-item">

                      <div className="incident-icon">
                        💡
                      </div>

                      <div>
                        <h4>Street Light Survey</h4>
                        <p>Identify non-functional street lights.</p>
                      </div>

                      <span className="status status-progress">
                        Active
                      </span>

                    </div>

                    <div className="program-item">

                      <div className="incident-icon">
                        🏘
                      </div>

                      <div>
                        <h4>Local Development Survey</h4>
                        <p>Collect verified community information.</p>
                      </div>

                      <span className="status status-pending">
                        Upcoming
                      </span>

                    </div>

                  </div>

                </div>

              </div>

              <div>

                <div className="card government-card">

                  <h3>Program Dashboard</h3>

                  <div className="government-stat">
                    <span>Registered Contributors</span>
                    <strong>12,480</strong>
                  </div>

                  <div className="government-stat">
                    <span>Active Tasks</span>
                    <strong>842</strong>
                  </div>

                  <div className="government-stat">
                    <span>Verified Tasks</span>
                    <strong>7,920</strong>
                  </div>

                  <div className="government-stat">
                    <span>Verified Impact</span>
                    <strong>94%</strong>
                  </div>

                </div>

                <div className="card side-card">

                  <h3>Why this matters</h3>

                  <p>
                    YUVNIXA can provide a transparent layer between public
                    programs, local contributors, verification and measurable
                    outcomes.
                  </p>

                </div>

              </div>

            </div>

          </div>

        )}

        {/* ABOUT */}
        {activePage === "About" && (

          <div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>About YUVNIXA</h2>

                  <p>
                    Verified Work • Skills • Earnings • Community Impact
                  </p>
                </div>

              </div>

              <p className="about-text">
                YUVNIXA is designed as a trusted digital platform where
                students, workers, citizens and local communities can discover
                meaningful opportunities, complete verified work, develop
                skills and measure their contribution.
              </p>

              <br />

              <p className="about-text">
                The platform goes beyond traditional job portals by connecting
                employment, paid tasks, skill services and authorized community
                work through a common verification and contribution framework.
              </p>

            </div>

            <div className="card">

              <div className="card-header">

                <div>
                  <h2>Core Innovation</h2>

                  <p>
                    Contribution Intelligence
                  </p>
                </div>

              </div>

              <div className="innovation-box">

                <div>
                  <strong>Person</strong>
                  <span>Skills + location + time</span>
                </div>

                <span>→</span>

                <div>
                  <strong>Opportunity</strong>
                  <span>Need + payment + impact</span>
                </div>

                <span>→</span>

                <div>
                  <strong>Verification</strong>
                  <span>Evidence + trust + approval</span>
                </div>

                <span>→</span>

                <div>
                  <strong>Value</strong>
                  <span>Earnings + skills + impact</span>
                </div>

              </div>

            </div>

          </div>

        )}

      </main>

      <footer className="footer">
        YUVNIXA • Work. Earn. Grow. Impact.
      </footer>

    </div>
  );
}

export default App;