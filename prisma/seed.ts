import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function day(offsetDays: number, hour = 9, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function nov(dayOfMonth: number, hour = 12): Date {
  return new Date(2026, 10, dayOfMonth, hour, 0, 0); // month 10 = November
}

async function main() {
  const demoPassword = await bcrypt.hash("Demo1234!", 12);
  const adminPassword = await bcrypt.hash("Admin1234!", 12);

  const demo = await prisma.user.upsert({
    where: { email: "demo@lifeos.app" },
    update: {
      name: "Demo User",
      passwordHash: demoPassword,
      role: "user",
      plan: "pro",
      emailVerified: new Date(),
      verificationToken: null,
      resetToken: null,
      resetTokenExpiry: null,
    },
    create: {
      email: "demo@lifeos.app",
      name: "Demo User",
      passwordHash: demoPassword,
      role: "user",
      plan: "pro",
      emailVerified: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@lifeos.app" },
    update: {
      name: "Admin",
      passwordHash: adminPassword,
      role: "admin",
      plan: "pro",
      emailVerified: new Date(),
      verificationToken: null,
      resetToken: null,
      resetTokenExpiry: null,
    },
    create: {
      email: "admin@lifeos.app",
      name: "Admin",
      passwordHash: adminPassword,
      role: "admin",
      plan: "pro",
      emailVerified: new Date(),
    },
  });

  const userId = demo.id;

  // Clear existing demo-user seed data first so re-seeding is idempotent.
  // Order matters: children before parents.
  await prisma.learningPlan.deleteMany({ where: { roadmap: { userId } } });
  await prisma.milestone.deleteMany({ where: { goal: { userId } } });
  await prisma.task.deleteMany({ where: { userId } });
  await prisma.transaction.deleteMany({ where: { userId } });
  await prisma.budget.deleteMany({ where: { userId } });
  await prisma.document.deleteMany({ where: { userId } });
  await prisma.goal.deleteMany({ where: { userId } });
  await prisma.roadmap.deleteMany({ where: { userId } });
  await prisma.skill.deleteMany({ where: { userId } });
  await prisma.calendarEvent.deleteMany({ where: { userId } });
  await prisma.notification.deleteMany({ where: { userId } });
  await prisma.activity.deleteMany({ where: { userId } });

  // --- Tasks (~8, mixed status/priority, some due today) ---
  await prisma.task.createMany({
    data: [
      { userId, title: "Finish Q4 budget review", description: "Reconcile November spending against budgets and flag overruns.", dueDate: day(0, 17), priority: "high", status: "todo", category: "Finance" },
      { userId, title: "Prepare slides for Monday standup", description: "Sprint recap, blockers, and next week's priorities.", dueDate: day(0, 10), priority: "high", status: "in_progress", category: "Work" },
      { userId, title: "Renew car insurance", description: "Compare quotes before the policy lapses.", dueDate: day(2), priority: "medium", status: "todo", category: "Personal" },
      { userId, title: "Book dentist appointment", dueDate: day(4), priority: "low", status: "todo", category: "Health" },
      { userId, title: "Read 30 pages of 'Atomic Habits'", dueDate: day(0, 21), priority: "low", status: "todo", category: "Learning" },
      { userId, title: "Submit expense report", description: "October travel receipts.", dueDate: day(-1), priority: "medium", status: "done", category: "Work" },
      { userId, title: "Plan weekend grocery run", dueDate: day(1), priority: "medium", status: "in_progress", category: "Home" },
      { userId, title: "Update LinkedIn profile", description: "Add the LifeOS project and recent certification.", dueDate: day(6), priority: "low", status: "todo", category: "Career" },
    ],
  });

  // --- Transactions (~15 across Nov 2026) ---
  await prisma.transaction.createMany({
    data: [
      { userId, type: "income", amount: 5200, category: "Salary", note: "November salary", date: nov(1, 9) },
      { userId, type: "income", amount: 350, category: "Freelance", note: "Side project — landing page", date: nov(14, 15) },
      { userId, type: "expense", amount: 1450, category: "Housing", note: "Monthly rent", date: nov(2, 10) },
      { userId, type: "expense", amount: 320, category: "Groceries", note: "Weekly shop — supermarket", date: nov(3, 18) },
      { userId, type: "expense", amount: 285, category: "Groceries", note: "Weekly shop — farmers market", date: nov(10, 18) },
      { userId, type: "expense", amount: 310, category: "Groceries", note: "Weekly shop — supermarket", date: nov(17, 18) },
      { userId, type: "expense", amount: 15.99, category: "Subscriptions", note: "Music streaming", date: nov(5, 8) },
      { userId, type: "expense", amount: 12.99, category: "Subscriptions", note: "Video streaming", date: nov(6, 8) },
      { userId, type: "expense", amount: 49, category: "Subscriptions", note: "Cloud storage + apps", date: nov(7, 8) },
      { userId, type: "expense", amount: 85, category: "Transport", note: "Fuel", date: nov(8, 9) },
      { userId, type: "expense", amount: 42, category: "Transport", note: "Ride-hailing", date: nov(12, 19) },
      { userId, type: "expense", amount: 68, category: "Transport", note: "Fuel", date: nov(19, 9) },
      { userId, type: "expense", amount: 120, category: "Other", note: "Dinner with friends", date: nov(15, 20) },
      { userId, type: "expense", amount: 45, category: "Other", note: "Pharmacy", date: nov(20, 11) },
      { userId, type: "expense", amount: 95, category: "Other", note: "Home supplies", date: nov(22, 14) },
    ],
  });

  // --- Budgets (2) ---
  await prisma.budget.createMany({
    data: [
      { userId, category: "Groceries", monthlyLimit: 1000, month: "2026-11" },
      { userId, category: "Transport", monthlyLimit: 250, month: "2026-11" },
    ],
  });

  // --- Documents (2, metadata only) ---
  await prisma.document.createMany({
    data: [
      { userId, name: "Passport.pdf", filePath: "uploads/demo/passport.pdf", fileSize: 245760, mimeType: "application/pdf", expiryDate: new Date(2031, 4, 15), category: "Identity" },
      { userId, name: "Car-Insurance-2026.pdf", filePath: "uploads/demo/car-insurance-2026.pdf", fileSize: 182320, mimeType: "application/pdf", expiryDate: day(30), category: "Insurance" },
    ],
  });

  // --- Goals (3) with milestones ---
  const goal1 = await prisma.goal.create({
    data: {
      userId, title: "Save $5,000 emergency fund", description: "Build a 3-month safety net before the end of the year.",
      targetDate: new Date(2026, 11, 31), progress: 62, status: "active",
      milestones: { create: [
        { title: "Save first $1,000", done: true },
        { title: "Reach $2,500", done: true, dueDate: nov(15) },
        { title: "Reach $5,000", done: false, dueDate: new Date(2026, 11, 31) },
      ] },
    },
  });
  const goal2 = await prisma.goal.create({
    data: {
      userId, title: "Run a 10K", description: "Train consistently and finish a 10K race in under 60 minutes.",
      targetDate: new Date(2027, 1, 28), progress: 35, status: "active",
      milestones: { create: [
        { title: "Run 5K without stopping", done: true },
        { title: "Run 7K comfortably", done: false, dueDate: new Date(2026, 11, 20) },
        { title: "Complete 10K race", done: false, dueDate: new Date(2027, 1, 28) },
      ] },
    },
  });
  const goal3 = await prisma.goal.create({
    data: {
      userId, title: "Read 12 books this year", description: "One book a month — fiction and non-fiction mixed.",
      targetDate: new Date(2026, 11, 31), progress: 83, status: "active",
      milestones: { create: [
        { title: "Finish 6 books", done: true },
        { title: "Finish 10 books", done: true, dueDate: nov(10) },
        { title: "Finish 12 books", done: false, dueDate: new Date(2026, 11, 31) },
      ] },
    },
  });
  void goal1; void goal2; void goal3;

  // --- Roadmaps (2) with learning plans + skills ---
  const roadmap1 = await prisma.roadmap.create({
    data: {
      userId, title: "Become a Senior Full-Stack Developer", description: "From mid-level to senior: system design, leadership, and depth in React + Node.",
      targetRole: "Senior Full-Stack Developer", status: "active",
      learningPlans: { create: [
        { title: "Complete system design course", description: "Caching, queues, database scaling.", done: true },
        { title: "Lead a cross-team feature", description: "Own planning, delivery, and rollout.", done: false, dueDate: new Date(2026, 11, 15) },
        { title: "Ship a performance optimisation", description: "Cut p95 latency on the main API by 30%.", done: false, dueDate: new Date(2027, 0, 31) },
      ] },
    },
  });
  const roadmap2 = await prisma.roadmap.create({
    data: {
      userId, title: "Learn AI Engineering", description: "RAG, agents, and evals — ship a real AI feature.",
      targetRole: "AI Engineer", status: "active",
      learningPlans: { create: [
        { title: "Build a RAG chatbot", description: "Embeddings, retrieval, citations.", done: true },
        { title: "Build an agent with tool use", description: "Multi-step tasks with human approval.", done: false, dueDate: new Date(2026, 11, 30) },
        { title: "Learn evals and observability", description: "Trace, score, and improve agent runs.", done: false, dueDate: new Date(2027, 1, 15) },
      ] },
    },
  });
  void roadmap1; void roadmap2;

  await prisma.skill.createMany({
    data: [
      { userId, name: "React", level: 4, category: "Frontend" },
      { userId, name: "Node.js", level: 4, category: "Backend" },
      { userId, name: "TypeScript", level: 4, category: "Languages" },
      { userId, name: "System Design", level: 2, category: "Architecture" },
      { userId, name: "Python", level: 3, category: "Languages" },
      { userId, name: "LangChain", level: 2, category: "AI" },
    ],
  });

  // --- Calendar events (~6, some today/upcoming) ---
  await prisma.calendarEvent.createMany({
    data: [
      { userId, title: "Team standup", description: "Daily sync with the product team.", start: day(0, 9, 30), end: day(0, 10, 0), type: "meeting" },
      { userId, title: "Budget review", description: "Monthly finance check-in.", start: day(0, 17, 0), end: day(0, 18, 0), type: "event" },
      { userId, title: "Dentist appointment", start: day(4, 11, 0), end: day(4, 12, 0), type: "appointment" },
      { userId, title: "10K training run", start: day(1, 7, 0), end: day(1, 8, 0), type: "event" },
      { userId, title: "Project deadline — LifeOS v1", start: day(7, 17, 0), end: day(7, 18, 0), type: "deadline" },
      { userId, title: "Dinner with family", start: day(3, 19, 30), end: day(3, 21, 0), type: "event" },
    ],
  });

  // --- Notifications (~5) ---
  await prisma.notification.createMany({
    data: [
      { userId, title: "Budget alert", message: "Groceries spending is at 90% of your November budget.", type: "finance", read: false, link: "/finance" },
      { userId, title: "Task due today", message: "Finish Q4 budget review is due today at 5:00 PM.", type: "task", read: false, link: "/tasks" },
      { userId, title: "Document expiring soon", message: "Car insurance expires in 30 days — time to renew.", type: "document", read: false, link: "/documents" },
      { userId, title: "Goal milestone reached", message: "You passed $2,500 on your emergency fund goal.", type: "goal", read: true, link: "/goals" },
      { userId, title: "Welcome to LifeOS", message: "Your demo workspace is ready. Explore tasks, finance, and goals.", type: "info", read: true, link: "/dashboard" },
    ],
  });

  // --- Activities (~8) ---
  await prisma.activity.createMany({
    data: [
      { userId, action: "task_completed", detail: "Completed 'Submit expense report'", createdAt: day(-1, 16) },
      { userId, action: "transaction_added", detail: "Added expense $95 — Home supplies", createdAt: nov(22, 14) },
      { userId, action: "goal_updated", detail: "Emergency fund progress updated to 62%", createdAt: nov(20, 10) },
      { userId, action: "document_uploaded", detail: "Uploaded Car-Insurance-2026.pdf", createdAt: nov(18, 9) },
      { userId, action: "task_created", detail: "Created 'Finish Q4 budget review'", createdAt: nov(24, 8) },
      { userId, action: "skill_updated", detail: "LangChain level updated to 2", createdAt: nov(16, 12) },
      { userId, action: "event_created", detail: "Created 'Project deadline — LifeOS v1'", createdAt: nov(15, 11) },
      { userId, action: "login", detail: "Signed in from web", createdAt: day(0, 8, 30) },
    ],
  });

  await prisma.platformSetting.upsert({
    where: { key: "site_name" },
    update: { value: "LifeOS" },
    create: { key: "site_name", value: "LifeOS" },
  });

  console.log(`Seeded demo user ${demo.email} (id ${demo.id}) and admin@lifeos.app`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
