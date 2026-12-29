const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = 5000;
const DB_FILE = path.join(__dirname, "yuvnixa-db.json");

// =====================================================
// YUVNIXA
// Youth Opportunity & Community Impact Network
//
// Core invention:
// Community Problem
//      ↓
// Verification
//      ↓
// Problem Decomposition
//      ↓
// Skill Matching
//      ↓
// Micro-Mission
//      ↓
// Proof of Work
//      ↓
// Verification
//      ↓
// Contribution Payment
//      ↓
// Impact Ledger
//      ↓
// Career Passport
// =====================================================

// -----------------------------
// Database
// -----------------------------

function createId(prefix) {
  return (
    prefix +
    "-" +
    Date.now().toString(36) +
    "-" +
    crypto.randomBytes(3).toString("hex")
  );
}

function defaultDatabase() {
  return {
    users: [
      {
        id: "user-bhavya",
        name: "Bhavya Sree",
        email: "bhavya@yuvnixa.local",
        role: "youth",
        location: "Kurnool",
        skills: ["Technology", "Communication", "Digital Skills"],
        earnings: 0,
        impact_points: 0,
        tasks_completed: 0,
        people_helped: 0,
        reliability: 96,
        available: true,
        createdAt: new Date().toISOString()
      }
    ],

    problems: [],

    missions: [],

    proofs: [],

    transactions: [],

    ledger: [],

    notifications: []
  };
}

function loadDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = defaultDatabase();
      saveDB(initial);
      return initial;
    }

    const raw = fs.readFileSync(DB_FILE, "utf8");

    if (!raw.trim()) {
      const initial = defaultDatabase();
      saveDB(initial);
      return initial;
    }

    return JSON.parse(raw);
  } catch (error) {
    console.error("Database read error:", error);

    const initial = defaultDatabase();
    saveDB(initial);
    return initial;
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

let db = loadDB();

// -----------------------------
// Utility functions
// -----------------------------

function sendJSON(res, statusCode, data) {
  const output = JSON.stringify(data);

  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });

  res.end(output);
}

function sendError(res, statusCode, message) {
  sendJSON(res, statusCode, {
    success: false,
    message
  });
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function now() {
  return new Date().toISOString();
}

function findUser(userId) {
  return db.users.find(user => user.id === userId);
}

function calculateMatchScore(user, mission) {
  let score = 50;

  const userSkills = (user.skills || []).map(x => x.toLowerCase());
  const required = (mission.skillsRequired || []).map(x =>
    x.toLowerCase()
  );

  const skillMatches = required.filter(skill =>
    userSkills.some(userSkill =>
      userSkill.includes(skill) || skill.includes(userSkill)
    )
  );

  score += Math.min(skillMatches.length * 15, 30);

  if (
    user.location &&
    mission.location &&
    user.location.toLowerCase() === mission.location.toLowerCase()
  ) {
    score += 10;
  }

  score += Math.min((user.reliability || 0) / 20, 5);

  return Math.min(Math.round(score), 100);
}

// =====================================================
// PROBLEM DECOMPOSITION ENGINE
// =====================================================

function decomposeProblem(problem) {
  const category = (problem.category || "Community").toLowerCase();

  let tasks = [];

  if (
    category.includes("technology") ||
    category.includes("computer") ||
    category.includes("digital")
  ) {
    tasks = [
      {
        title: "Initial Diagnosis",
        description:
          "Inspect the reported technology issue and identify the likely cause.",
        reward: 50,
        skill: "Technology"
      },
      {
        title: "Repair / Technical Support",
        description:
          "Perform the required repair or technical assistance.",
        reward: 150,
        skill: "Technology"
      },
      {
        title: "Software / Configuration Setup",
        description:
          "Install, configure or restore the required software/settings.",
        reward: 100,
        skill: "Digital Skills"
      },
      {
        title: "Final Testing",
        description:
          "Test the solution and confirm that the reported problem is resolved.",
        reward: 50,
        skill: "Technology"
      },
      {
        title: "Impact Documentation",
        description:
          "Document the completed work and submit verification evidence.",
        reward: 50,
        skill: "Communication"
      }
    ];
  } else if (
    category.includes("education") ||
    category.includes("student")
  ) {
    tasks = [
      {
        title: "Need Assessment",
        description: "Understand and document the educational requirement.",
        reward: 40,
        skill: "Communication"
      },
      {
        title: "Learning Support",
        description: "Provide practical support to the beneficiary.",
        reward: 100,
        skill: "Education"
      },
      {
        title: "Resource Preparation",
        description: "Prepare useful educational material or resources.",
        reward: 80,
        skill: "Digital Skills"
      },
      {
        title: "Outcome Verification",
        description: "Confirm that the beneficiary received the required support.",
        reward: 50,
        skill: "Communication"
      }
    ];
  } else if (
    category.includes("environment") ||
    category.includes("clean")
  ) {
    tasks = [
      {
        title: "Site Inspection",
        description: "Inspect and document the environmental issue.",
        reward: 40,
        skill: "Field Work"
      },
      {
        title: "Community Action",
        description: "Participate in the required cleanup or improvement activity.",
        reward: 120,
        skill: "Community Service"
      },
      {
        title: "Waste / Material Segregation",
        description: "Assist with appropriate segregation and organization.",
        reward: 80,
        skill: "Community Service"
      },
      {
        title: "Final Verification",
        description: "Verify the completed improvement with evidence.",
        reward: 60,
        skill: "Communication"
      }
    ];
  } else if (
    category.includes("road") ||
    category.includes("traffic") ||
    category.includes("safety")
  ) {
    tasks = [
      {
        title: "Issue Inspection",
        description: "Inspect and document the reported public safety issue.",
        reward: 50,
        skill: "Field Work"
      },
      {
        title: "Evidence Collection",
        description: "Collect location, photographs and other useful evidence.",
        reward: 60,
        skill: "Digital Skills"
      },
      {
        title: "Authority Coordination",
        description: "Help communicate the verified issue to the responsible authority.",
        reward: 100,
        skill: "Communication"
      },
      {
        title: "Resolution Verification",
        description: "Confirm whether the reported issue has been resolved.",
        reward: 70,
        skill: "Field Work"
      }
    ];
  } else {
    tasks = [
      {
        title: "Problem Inspection",
        description: "Inspect and understand the community problem.",
        reward: 50,
        skill: "Field Work"
      },
      {
        title: "Evidence Collection",
        description: "Collect relevant proof and documentation.",
        reward: 60,
        skill: "Digital Skills"
      },
      {
        title: "Community Assistance",
        description: "Perform the main activity required to solve the problem.",
        reward: 120,
        skill: "Community Service"
      },
      {
        title: "Resolution Verification",
        description: "Verify that the community problem has been addressed.",
        reward: 70,
        skill: "Communication"
      }
    ];
  }

  return tasks;
}

// =====================================================
// CREATE MISSIONS FROM PROBLEM
// =====================================================

function createMissionsForProblem(problem) {
  const tasks = decomposeProblem(problem);

  const created = [];

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];

    const mission = {
      id: createId("mission"),
      problemId: problem.id,
      title: task.title,
      description: task.description,

      category: problem.category,
      location: problem.location,

      reward: task.reward,

      skillsRequired: [task.skill],

      status: "available",

      assignedTo: null,

      matchScore: null,

      proofStatus: "not_submitted",

      verificationStatus: "pending",

      createdAt: now(),
      acceptedAt: null,
      completedAt: null,
      verifiedAt: null
    };

    db.missions.push(mission);
    created.push(mission);
  }

  return created;
}

// =====================================================
// MATCHING ENGINE
// =====================================================

function getMatches(userId) {
  const user = findUser(userId);

  if (!user) {
    return [];
  }

  return db.missions
    .filter(mission => mission.status === "available")
    .map(mission => {
      const matchScore = calculateMatchScore(user, mission);

      return {
        ...mission,
        matchScore
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

// =====================================================
// ACCEPT MISSION
// =====================================================

function acceptMission(missionId, userId) {
  const mission = db.missions.find(m => m.id === missionId);

  if (!mission) {
    throw new Error("Mission not found");
  }

  if (mission.status !== "available") {
    throw new Error("Mission is no longer available");
  }

  const user = findUser(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const matchScore = calculateMatchScore(user, mission);

  mission.status = "accepted";
  mission.assignedTo = userId;
  mission.matchScore = matchScore;
  mission.acceptedAt = now();
  mission.proofStatus = "not_submitted";
  mission.verificationStatus = "pending";

  saveDB(db);

  return {
    mission,
    matchScore
  };
}

// =====================================================
// SUBMIT PROOF
// =====================================================

function submitProof(missionId, userId, data) {
  const mission = db.missions.find(m => m.id === missionId);

  if (!mission) {
    throw new Error("Mission not found");
  }

  if (mission.assignedTo !== userId) {
    throw new Error("This mission is not assigned to this user");
  }

  if (mission.status !== "accepted") {
    throw new Error("Mission is not active");
  }

  const proof = {
    id: createId("proof"),
    missionId,
    userId,

    description:
      data.description ||
      "Proof submitted by youth contributor.",

    evidence:
      data.evidence ||
      "Demo verification evidence",

    submittedAt: now(),

    status: "pending"
  };

  db.proofs.push(proof);

  mission.status = "proof_submitted";
  mission.proofStatus = "submitted";

  saveDB(db);

  return proof;
}

// =====================================================
// APPROVE VERIFICATION
// =====================================================

function approveMissionVerification(missionId) {
  const mission = db.missions.find(m => m.id === missionId);

  if (!mission) {
    throw new Error("Mission not found");
  }

  if (!mission.assignedTo) {
    throw new Error("Mission has no contributor");
  }

  const user = findUser(mission.assignedTo);

  if (!user) {
    throw new Error("Contributor not found");
  }

  const proof = db.proofs.find(
    p =>
      p.missionId === missionId &&
      p.userId === mission.assignedTo &&
      p.status === "pending"
  );

  if (proof) {
    proof.status = "approved";
    proof.verifiedAt = now();
  }

  mission.status = "completed";
  mission.proofStatus = "approved";
  mission.verificationStatus = "approved";
  mission.completedAt = now();
  mission.verifiedAt = now();

  // -----------------------------
  // Payment
  // -----------------------------

  const payment = {
    id: createId("txn"),
    userId: user.id,
    missionId: mission.id,
    type: "mission_reward",
    amount: mission.reward,
    status: "completed",
    description: `Reward for completing ${mission.title}`,
    createdAt: now()
  };

  db.transactions.push(payment);

  // -----------------------------
  // User statistics
  // -----------------------------

  user.earnings = Number(user.earnings || 0) + mission.reward;
  user.tasks_completed = Number(user.tasks_completed || 0) + 1;
  user.impact_points = Number(user.impact_points || 0) + 25;
  user.people_helped = Number(user.people_helped || 0) + 1;

  // -----------------------------
  // Impact Ledger
  // -----------------------------

  const ledgerEntry = {
    id: createId("ledger"),

    userId: user.id,

    missionId: mission.id,

    problemId: mission.problemId,

    contributionType: "verified_micro_contribution",

    contribution: mission.title,

    contributionValue: mission.reward,

    payment: mission.reward,

    impactPoints: 25,

    beneficiaryCount: 1,

    verification: "verified",

    evidenceId: proof ? proof.id : null,

    timestamp: now()
  };

  db.ledger.push(ledgerEntry);

  // -----------------------------
  // Notification
  // -----------------------------

  db.notifications.push({
    id: createId("notification"),
    userId: user.id,
    type: "payment",
    title: "Mission verified",
    message: `₹${mission.reward} has been added to your YUVNIXA earnings.`,
    createdAt: now(),
    read: false
  });

  saveDB(db);

  return {
    payment,
    impact: ledgerEntry
  };
}

// =====================================================
// REJECT VERIFICATION
// =====================================================

function rejectMissionVerification(missionId, reason) {
  const mission = db.missions.find(m => m.id === missionId);

  if (!mission) {
    throw new Error("Mission not found");
  }

  const proof = db.proofs.find(
    p =>
      p.missionId === missionId &&
      p.status === "pending"
  );

  if (proof) {
    proof.status = "rejected";
    proof.rejectionReason = reason;
    proof.rejectedAt = now();
  }

  mission.status = "accepted";
  mission.proofStatus = "rejected";
  mission.verificationStatus = "rejected";

  db.notifications.push({
    id: createId("notification"),
    userId: mission.assignedTo,
    type: "verification",
    title: "Proof needs improvement",
    message: reason,
    createdAt: now(),
    read: false
  });

  saveDB(db);

  return {
    mission,
    reason
  };
}

// =====================================================
// PENDING VERIFICATIONS
// =====================================================

function getPendingVerifications() {
  return db.missions
    .filter(
      mission =>
        mission.status === "proof_submitted" ||
        mission.proofStatus === "submitted"
    )
    .map(mission => {
      const proof = db.proofs.find(
        p =>
          p.missionId === mission.id &&
          p.status === "pending"
      );

      const user = findUser(mission.assignedTo);

      return {
        ...mission,

        contributor: user
          ? {
              id: user.id,
              name: user.name,
              reliability: user.reliability
            }
          : null,

        proof: proof || null
      };
    });
}

// =====================================================
// CONTRIBUTION LEDGER
// =====================================================

function getContributionLedger() {
  return db.ledger
    .map(entry => {
      const user = findUser(entry.userId);

      return {
        ...entry,

        contributorName: user
          ? user.name
          : "Unknown contributor"
      };
    })
    .sort(
      (a, b) =>
        new Date(b.timestamp) -
        new Date(a.timestamp)
    );
}

// =====================================================
// CAREER PASSPORT
// =====================================================

function getCareerPassport(userId) {
  const user = findUser(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const userLedger = db.ledger.filter(
    entry => entry.userId === userId
  );

  const userTransactions = db.transactions.filter(
    transaction => transaction.userId === userId
  );

  const completedMissions = db.missions.filter(
    mission =>
      mission.assignedTo === userId &&
      mission.status === "completed"
  );

  const skills = [
    ...new Set(
      completedMissions.flatMap(
        mission => mission.skillsRequired || []
      )
    )
  ];

  return {
    user: {
      id: user.id,
      name: user.name,
      location: user.location,
      reliability: user.reliability
    },

    verifiedSkills: [
      ...new Set([
        ...(user.skills || []),
        ...skills
      ])
    ],

    verifiedTasks: completedMissions.length,

    totalEarnings: user.earnings,

    impactPoints: user.impact_points,

    peopleHelped: user.people_helped,

    contributionCount: userLedger.length,

    totalImpactValue: userLedger.reduce(
      (sum, item) =>
        sum + Number(item.contributionValue || 0),
      0
    ),

    reliability: user.reliability,

    transactions: userTransactions,

    ledger: userLedger
  };
}

// =====================================================
// DASHBOARD
// =====================================================

function getDashboard(userId = "user-bhavya") {
  const user = findUser(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const missions = getMatches(userId);

  const transactions = db.transactions
    .filter(transaction => transaction.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );

  const activeMissions = db.missions.filter(
    mission =>
      mission.assignedTo === userId &&
      mission.status !== "completed"
  );

  const completedMissions = db.missions.filter(
    mission =>
      mission.assignedTo === userId &&
      mission.status === "completed"
  );

  return {
    success: true,

    user: {
      ...user,
      active_missions: activeMissions.length,
      completed_missions: completedMissions.length
    },

    missions,

    transactions
  };
}

// =====================================================
// ROUTER
// =====================================================

async function handleRequest(req, res) {
  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });

    res.end();
    return;
  }

  const url = new URL(
    req.url,
    `http://${req.headers.host}`
  );

  const pathname = url.pathname;
  const method = req.method;

  try {
    // =================================================
    // HEALTH
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/health"
    ) {
      return sendJSON(res, 200, {
        success: true,
        message: "YUVNIXA API is running",
        database: "Local JSON database",
        timestamp: now()
      });
    }

    // =================================================
    // DASHBOARD
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/dashboard"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      return sendJSON(
        res,
        200,
        getDashboard(userId)
      );
    }

    // =================================================
    // USERS
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/users"
    ) {
      return sendJSON(res, 200, {
        success: true,
        users: db.users
      });
    }

    // =================================================
    // USER PROFILE
    // =================================================

    const userMatch = pathname.match(
      /^\/api\/users\/([^/]+)$/
    );

    if (
      method === "GET" &&
      userMatch
    ) {
      const user = findUser(userMatch[1]);

      if (!user) {
        return sendError(
          res,
          404,
          "User not found"
        );
      }

      return sendJSON(res, 200, {
        success: true,
        user
      });
    }

    // =================================================
    // PROBLEMS - GET
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/problems"
    ) {
      return sendJSON(res, 200, {
        success: true,
        problems: db.problems
      });
    }

    // =================================================
    // PROBLEMS - CREATE
    // =================================================

    if (
      method === "POST" &&
      pathname === "/api/problems"
    ) {
      const body = await getBody(req);

      if (!body.title) {
        return sendError(
          res,
          400,
          "Problem title is required"
        );
      }

      const problem = {
        id: createId("problem"),

        title: body.title,

        description:
          body.description ||
          "Community problem reported through YUVNIXA.",

        category:
          body.category ||
          "Community",

        location:
          body.location ||
          "Local Community",

        reward: Number(body.reward || 300),

        reportedBy:
          body.reportedBy ||
          "community-user",

        status: "verified",

        createdAt: now(),

        missionCount: 0
      };

      db.problems.push(problem);

      const missions =
        createMissionsForProblem(problem);

      problem.missionCount = missions.length;

      saveDB(db);

      return sendJSON(res, 201, {
        success: true,

        message:
          "Problem verified and decomposed into micro-missions",

        problem,

        missions
      });
    }

    // =================================================
    // MISSIONS - GET ALL
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/missions"
    ) {
      return sendJSON(res, 200, {
        success: true,
        missions: db.missions
      });
    }

    // =================================================
    // MATCHING
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/matches"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      return sendJSON(res, 200, {
        success: true,
        matches: getMatches(userId)
      });
    }

    // =================================================
    // ACCEPT MISSION
    // =================================================

    const acceptMatch = pathname.match(
      /^\/api\/missions\/([^/]+)\/accept$/
    );

    if (
      method === "POST" &&
      acceptMatch
    ) {
      const missionId = acceptMatch[1];

      const body = await getBody(req);

      const userId =
        body.userId ||
        "user-bhavya";

      const result =
        acceptMission(
          missionId,
          userId
        );

      return sendJSON(res, 200, {
        success: true,
        message: "Mission accepted",
        mission: result.mission,
        matchScore: result.matchScore
      });
    }

    // =================================================
    // SUBMIT PROOF
    // =================================================

    const proofMatch = pathname.match(
      /^\/api\/missions\/([^/]+)\/proof$/
    );

    if (
      method === "POST" &&
      proofMatch
    ) {
      const missionId =
        proofMatch[1];

      const body =
        await getBody(req);

      const userId =
        body.userId ||
        "user-bhavya";

      const proof =
        submitProof(
          missionId,
          userId,
          body
        );

      return sendJSON(res, 200, {
        success: true,
        message:
          "Proof submitted for verification",
        proof
      });
    }

    // =================================================
    // VERIFY MISSION
    // =================================================

    const verifyMatch = pathname.match(
      /^\/api\/missions\/([^/]+)\/verify$/
    );

    if (
      method === "POST" &&
      verifyMatch
    ) {
      const missionId =
        verifyMatch[1];

      const result =
        approveMissionVerification(
          missionId
        );

      return sendJSON(res, 200, {
        success: true,
        message:
          "Mission verified and payment released",
        payment: result.payment,
        impact: result.impact
      });
    }

    // =================================================
    // VERIFICATION CENTER
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/verification/pending"
    ) {
      return sendJSON(res, 200, {
        success: true,
        verifications:
          getPendingVerifications()
      });
    }

    // =================================================
    // APPROVE
    // =================================================

    const approveMatch = pathname.match(
      /^\/api\/verification\/([^/]+)\/approve$/
    );

    if (
      method === "POST" &&
      approveMatch
    ) {
      const missionId =
        approveMatch[1];

      const result =
        approveMissionVerification(
          missionId
        );

      return sendJSON(res, 200, {
        success: true,

        message:
          "Mission verified successfully",

        payment: result.payment,

        impact: result.impact
      });
    }

    // =================================================
    // REJECT
    // =================================================

    const rejectMatch = pathname.match(
      /^\/api\/verification\/([^/]+)\/reject$/
    );

    if (
      method === "POST" &&
      rejectMatch
    ) {
      const missionId =
        rejectMatch[1];

      const body =
        await getBody(req);

      const result =
        rejectMissionVerification(
          missionId,
          body.reason ||
            "Proof requires additional evidence."
        );

      return sendJSON(res, 200, {
        success: true,

        message:
          "Mission proof rejected",

        result
      });
    }

    // =================================================
    // LEDGER
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/ledger"
    ) {
      return sendJSON(res, 200, {
        success: true,

        ledger:
          getContributionLedger()
      });
    }

    // =================================================
    // CAREER PASSPORT
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/career-passport"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      return sendJSON(res, 200, {
        success: true,

        passport:
          getCareerPassport(userId)
      });
    }

    // =================================================
    // TRANSACTIONS
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/transactions"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      return sendJSON(res, 200, {
        success: true,

        transactions:
          db.transactions.filter(
            transaction =>
              transaction.userId === userId
          )
      });
    }

    // =================================================
    // IMPACT
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/impact"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      const user = findUser(userId);

      if (!user) {
        return sendError(
          res,
          404,
          "User not found"
        );
      }

      const contributions =
        db.ledger.filter(
          entry =>
            entry.userId === userId
        );

      return sendJSON(res, 200, {
        success: true,

        impact: {
          points: user.impact_points,
          peopleHelped:
            user.people_helped,
          tasksCompleted:
            user.tasks_completed,
          earnings:
            user.earnings,
          contributions:
            contributions.length
        }
      });
    }

    // =================================================
    // NOTIFICATIONS
    // =================================================

    if (
      method === "GET" &&
      pathname === "/api/notifications"
    ) {
      const userId =
        url.searchParams.get("userId") ||
        "user-bhavya";

      return sendJSON(res, 200, {
        success: true,

        notifications:
          db.notifications.filter(
            notification =>
              notification.userId === userId
          )
      });
    }

    // =================================================
    // RESET DEMO DATABASE
    // =================================================

    if (
      method === "POST" &&
      pathname === "/api/demo/reset"
    ) {
      db = defaultDatabase();

      saveDB(db);

      return sendJSON(res, 200, {
        success: true,
        message:
          "YUVNIXA demo database reset"
      });
    }

    // =================================================
    // 404
    // =================================================

    return sendError(
      res,
      404,
      "API endpoint not found"
    );

  } catch (error) {
    console.error(
      "API ERROR:",
      error
    );

    return sendError(
      res,
      500,
      error.message ||
        "Internal server error"
    );
  }
}

// =====================================================
// SERVER
// =====================================================

const server = http.createServer(
  handleRequest
);

server.listen(PORT, () => {
  console.log("");
  console.log(
    "=========================================="
  );
  console.log(
    "        YUVNIXA BACKEND SERVER"
  );
  console.log(
    "=========================================="
  );
  console.log(
    `API: http://localhost:${PORT}`
  );
  console.log(
    `Database: ${DB_FILE}`
  );
  console.log(
    "Status: RUNNING"
  );
  console.log(
    "=========================================="
  );
  console.log("");
});