export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'projects', label: 'Projects' },
  { id: 'team', label: 'Team' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'reports', label: 'Reports' },
];

export const ROLE_META = {
  Admin: {
    name: 'Aarav Mehta',
    email: 'admin@worksphere.io',
    badgeClass: 'bg-slate-800 text-white',
    summary: 'Organization-wide overview across all departments and teams.',
  },
  Manager: {
    name: 'Priya Sharma',
    email: 'manager@worksphere.io',
    badgeClass: 'bg-teal-700 text-white',
    summary: 'Sprint execution, team capacity, and project delivery status.',
  },
  Employee: {
    name: 'Rohan Verma',
    email: 'employee@worksphere.io',
    badgeClass: 'bg-amber-600 text-white',
    summary: 'Assigned tasks, active sprint deliverables, and daily priorities.',
  },
};

export const KPI_STATS = [
  {
    id: 'projects',
    label: 'Projects',
    value: 8,
    trend: '3 active sprints',
    accent: 'text-teal-700',
  },
  {
    id: 'open-tasks',
    label: 'Open tasks',
    value: 24,
    trend: '10 in progress',
    accent: 'text-amber-600',
  },
  {
    id: 'completed',
    label: 'Completed',
    value: 61,
    trend: '84% on-time rate',
    accent: 'text-emerald-700',
  },
];

export const KANBAN_COLUMNS = [
  {
    id: 'TO_DO',
    title: 'To Do',
    dotColor: 'bg-slate-500',
    badgeColor: 'bg-slate-100 text-slate-700',
    tasks: [
      {
        id: 'WS-101',
        title: 'Design login page',
        description: 'Build responsive authentication screen with role selector and validation.',
        priority: 'High',
        project: 'WorkSphere UI',
        assignee: 'RV',
        dueDate: 'Dec 28',
      },
      {
        id: 'WS-102',
        title: 'Write API specs',
        description: 'Document GET & POST /api/tasks request/response contracts.',
        priority: 'Medium',
        project: 'Core Backend',
        assignee: 'PS',
        dueDate: 'Dec 29',
      },
      {
        id: 'WS-103',
        title: 'Role permission matrix',
        description: 'Define Admin, Manager, and Employee access rules for modules.',
        priority: 'Low',
        project: 'Security',
        assignee: 'AM',
        dueDate: 'Dec 30',
      },
    ],
  },
  {
    id: 'IN_PROGRESS',
    title: 'In Progress',
    dotColor: 'bg-amber-500',
    badgeColor: 'bg-amber-50 text-amber-700',
    tasks: [
      {
        id: 'WS-104',
        title: 'Task API',
        description: 'Implement Spring Boot REST controller with in-memory task store.',
        priority: 'High',
        project: 'Core Backend',
        assignee: 'PS',
        dueDate: 'Dec 26',
      },
      {
        id: 'WS-105',
        title: 'Role access',
        description: 'Prepare dashboard layouts tailored to Admin, Manager, and Employee.',
        priority: 'Medium',
        project: 'WorkSphere UI',
        assignee: 'RV',
        dueDate: 'Dec 27',
      },
    ],
  },
  {
    id: 'DONE',
    title: 'Done',
    dotColor: 'bg-teal-600',
    badgeColor: 'bg-teal-50 text-teal-700',
    tasks: [
      {
        id: 'WS-106',
        title: 'Database design',
        description: 'Completed ER diagram for users, roles, teams, projects, and tasks.',
        priority: 'High',
        project: 'Architecture',
        assignee: 'AM',
        dueDate: 'Dec 24',
      },
      {
        id: 'WS-107',
        title: 'GitHub setup',
        description: 'Initialized repository with README, .gitignore, and branch conventions.',
        priority: 'Medium',
        project: 'DevOps',
        assignee: 'RV',
        dueDate: 'Dec 24',
      },
    ],
  },
];
