export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'projects', label: 'Projects' },
  { id: 'team', label: 'Team' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'reports', label: 'Reports' },
];

export const INITIAL_USERS = [
  {
    id: 1,
    fullName: 'Aarav Mehta',
    email: 'admin@worksphere.io',
    role: 'ADMIN',
    team: 'Platform Ops',
  },
  {
    id: 2,
    fullName: 'Priya Sharma',
    email: 'manager@worksphere.io',
    role: 'MANAGER',
    team: 'Engineering',
  },
  {
    id: 3,
    fullName: 'Rohan Verma',
    email: 'rohan@worksphere.io',
    role: 'EMPLOYEE',
    team: 'Frontend',
  },
  {
    id: 4,
    fullName: 'Sneha Kapoor',
    email: 'sneha@worksphere.io',
    role: 'EMPLOYEE',
    team: 'Backend',
  },
  {
    id: 5,
    fullName: 'Kabir Nair',
    email: 'kabir@worksphere.io',
    role: 'EMPLOYEE',
    team: 'QA & DevOps',
  },
];

export const INITIAL_PROJECTS = [
  {
    id: 1,
    name: 'WorkSphere UI',
    description: 'Responsive React frontend and Kanban workflow.',
    status: 'ACTIVE',
    lead: 'Priya Sharma',
    team: 'Frontend',
  },
  {
    id: 2,
    name: 'Core Backend API',
    description: 'Spring Boot REST endpoints for tasks, users, and projects.',
    status: 'ACTIVE',
    lead: 'Priya Sharma',
    team: 'Backend',
  },
  {
    id: 3,
    name: 'Enterprise Security',
    description: 'Role-based access control for Admin, Manager, and Employee.',
    status: 'PLANNED',
    lead: 'Aarav Mehta',
    team: 'Platform Ops',
  },
  {
    id: 4,
    name: 'Database Architecture',
    description: 'Relational schema and ER diagrams for core entities.',
    status: 'COMPLETED',
    lead: 'Aarav Mehta',
    team: 'Architecture',
  },
];

export const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Design login page',
    description: 'Build clean responsive sign-in screen with email and password validation.',
    status: 'TO_DO',
    priority: 'HIGH',
    assignee: 'Rohan Verma',
    project: 'WorkSphere UI',
    createdAt: '2026-12-25',
  },
  {
    id: 2,
    title: 'Write API specs',
    description: 'Document GET, POST, and PATCH /api/tasks contracts.',
    status: 'TO_DO',
    priority: 'MEDIUM',
    assignee: 'Sneha Kapoor',
    project: 'Core Backend API',
    createdAt: '2026-12-25',
  },
  {
    id: 3,
    title: 'Task API',
    description: 'Implement Spring Boot task endpoints with proper status codes.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignee: 'Sneha Kapoor',
    project: 'Core Backend API',
    createdAt: '2026-12-25',
  },
  {
    id: 4,
    title: 'Role access rules',
    description: 'Enforce Admin-only role changes and Manager task assignment.',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    assignee: 'Kabir Nair',
    project: 'Enterprise Security',
    createdAt: '2026-12-25',
  },
  {
    id: 5,
    title: 'Database design',
    description: 'Create ER diagram covering users, roles, teams, projects, and tasks.',
    status: 'DONE',
    priority: 'MEDIUM',
    assignee: 'Aarav Mehta',
    project: 'Database Architecture',
    createdAt: '2026-12-24',
  },
  {
    id: 6,
    title: 'GitHub setup',
    description: 'Initialize repository with README, .gitignore, and structured commits.',
    status: 'DONE',
    priority: 'LOW',
    assignee: 'Rohan Verma',
    project: 'WorkSphere UI',
    createdAt: '2026-12-24',
  },
];

export const KANBAN_COLUMNS = [
  { id: 'TO_DO', title: 'To Do', dotColor: 'bg-slate-500', badgeColor: 'bg-slate-200 text-slate-800' },
  { id: 'IN_PROGRESS', title: 'In Progress', dotColor: 'bg-amber-500', badgeColor: 'bg-amber-100 text-amber-800' },
  { id: 'DONE', title: 'Completed', dotColor: 'bg-teal-600', badgeColor: 'bg-teal-100 text-teal-800' },
];
