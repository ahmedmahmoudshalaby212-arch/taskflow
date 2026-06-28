import { generateId } from '../utils/idGenerator';

export const seedMockData = () => {
  const users = JSON.parse(localStorage.getItem('taskflow-users') || '[]');
  const existingProjects = JSON.parse(localStorage.getItem('taskflow-projects') || '{}');
  if (users.length > 0 && existingProjects?.state?.projects?.length > 0) return; // Already seeded

  let userId;
  let demoUser;
  if (users.length === 0) {
    userId = generateId();
    demoUser = { id: userId, name: 'Alex Johnson', email: 'demo@taskflow.com', password: 'demo123', avatar: null, role: 'admin', createdAt: new Date().toISOString() };
    localStorage.setItem('taskflow-users', JSON.stringify([demoUser]));
  } else {
    userId = users[0].id;
    demoUser = users[0];
  }

  // Seed team members
  const members = [
    { id: generateId(), userId, name: 'Alex Johnson', email: 'demo@taskflow.com', role: 'admin', joinedAt: new Date().toISOString() },
    { id: generateId(), userId: generateId(), name: 'Sarah Chen', email: 'sarah@taskflow.com', role: 'manager', joinedAt: new Date().toISOString() },
    { id: generateId(), userId: generateId(), name: 'Mike Rivera', email: 'mike@taskflow.com', role: 'member', joinedAt: new Date().toISOString() },
    { id: generateId(), userId: generateId(), name: 'Emma Wilson', email: 'emma@taskflow.com', role: 'member', joinedAt: new Date().toISOString() },
    { id: generateId(), userId: generateId(), name: 'James Lee', email: 'james@taskflow.com', role: 'viewer', joinedAt: new Date().toISOString() },
  ];

  // Seed projects
  const now = new Date();
  const projects = [
    { id: generateId(), name: 'Website Redesign', description: 'Complete overhaul of the company website with modern design', color: '#3b82f6', status: 'active', isFavorite: true, createdBy: userId, memberIds: [members[0].id, members[1].id], createdAt: new Date(now - 7 * 86400000).toISOString(), updatedAt: new Date().toISOString(), deadline: new Date(now.getTime() + 14 * 86400000).toISOString() },
    { id: generateId(), name: 'Mobile App v2', description: 'Next version of the mobile application with new features', color: '#8b5cf6', status: 'active', isFavorite: true, createdBy: userId, memberIds: [members[0].id, members[2].id, members[3].id], createdAt: new Date(now - 14 * 86400000).toISOString(), updatedAt: new Date().toISOString(), deadline: new Date(now.getTime() + 30 * 86400000).toISOString() },
    { id: generateId(), name: 'API Integration', description: 'Integrate third-party APIs for payment and analytics', color: '#10b981', status: 'active', isFavorite: false, createdBy: userId, memberIds: [members[1].id, members[2].id], createdAt: new Date(now - 5 * 86400000).toISOString(), updatedAt: new Date().toISOString(), deadline: new Date(now.getTime() + 21 * 86400000).toISOString() },
    { id: generateId(), name: 'Marketing Campaign', description: 'Q3 digital marketing campaign across social platforms', color: '#f59e0b', status: 'active', isFavorite: false, createdBy: userId, memberIds: [members[0].id, members[3].id], createdAt: new Date(now - 3 * 86400000).toISOString(), updatedAt: new Date().toISOString(), deadline: new Date(now.getTime() + 7 * 86400000).toISOString() },
    { id: generateId(), name: 'Data Migration', description: 'Migrate legacy database to new cloud infrastructure', color: '#ef4444', status: 'active', isFavorite: false, createdBy: userId, memberIds: [members[2].id], createdAt: new Date(now - 2 * 86400000).toISOString(), updatedAt: new Date().toISOString(), deadline: new Date(now.getTime() + 10 * 86400000).toISOString() },
  ];

  // Seed tasks for each project
  const tasks = [];
  const statuses = ['todo', 'inProgress', 'review', 'done'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  const taskTemplates = [
    ['Design homepage mockup', 'Create wireframes and high-fidelity mockups'],
    ['Implement authentication', 'Set up OAuth2 and JWT token handling'],
    ['Write unit tests', 'Cover critical paths with >80% coverage'],
    ['Database schema design', 'Design and document the data model'],
    ['API endpoint setup', 'Create REST endpoints for core features'],
    ['User feedback review', 'Analyze and prioritize user feedback'],
    ['Performance optimization', 'Profile and fix bottlenecks'],
    ['Documentation update', 'Update API docs and README'],
    ['Bug fix: login flow', 'Fix edge case in password reset'],
    ['Code review', 'Review pending pull requests'],
    ['Deploy to staging', 'Set up CI/CD pipeline for staging'],
    ['Accessibility audit', 'Ensure WCAG 2.1 AA compliance'],
  ];

  projects.forEach((project) => {
    const numTasks = 6 + Math.floor(Math.random() * 6);
    for (let i = 0; i < numTasks; i++) {
      const template = taskTemplates[i % taskTemplates.length];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const dueOffset = Math.floor(Math.random() * 14) - 3;
      tasks.push({
        id: generateId(),
        projectId: project.id,
        title: template[0],
        description: template[1],
        status,
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        dueDate: new Date(now.getTime() + dueOffset * 86400000).toISOString(),
        assigneeId: project.memberIds[Math.floor(Math.random() * project.memberIds.length)],
        labelIds: [],
        order: i,
        subtasks: [],
        createdAt: new Date(now - Math.floor(Math.random() * 7) * 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: status === 'done' ? new Date().toISOString() : null,
      });
    }
  });

  // Seed activities
  const activities = [];
  const activityTypes = ['PROJECT_CREATED', 'TASK_CREATED', 'TASK_MOVED', 'TASK_COMPLETED', 'PROJECT_UPDATED'];
  for (let i = 0; i < 20; i++) {
    const type = activityTypes[Math.floor(Math.random() * activityTypes.length)];
    const project = projects[Math.floor(Math.random() * projects.length)];
    activities.push({
      id: generateId(),
      type,
      entityId: type.includes('TASK') ? tasks[Math.floor(Math.random() * tasks.length)]?.id : project.id,
      entityName: type.includes('TASK') ? tasks[Math.floor(Math.random() * tasks.length)]?.title : project.name,
      projectId: project.id,
      userId,
      metadata: type === 'TASK_MOVED' ? { from: 'todo', to: 'inProgress' } : {},
      createdAt: new Date(now - i * 3600000 * 3).toISOString(),
    });
  }

  // Save to localStorage
  localStorage.setItem('taskflow-projects', JSON.stringify({ state: { projects, archivedProjects: [], favoriteIds: projects.filter(p => p.isFavorite).map(p => p.id), lastDeleted: null }, version: 1 }));
  localStorage.setItem('taskflow-tasks', JSON.stringify({ state: { tasks, labels: [], lastDeleted: null }, version: 1 }));
  localStorage.setItem('taskflow-team', JSON.stringify({ state: { members }, version: 1 }));
  localStorage.setItem('taskflow-activities', JSON.stringify({ state: { activities }, version: 1 }));
  localStorage.setItem('taskflow-notifications', JSON.stringify({ state: { notifications: [] }, version: 1 }));
};

