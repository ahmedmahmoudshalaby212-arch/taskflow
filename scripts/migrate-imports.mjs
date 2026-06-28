import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, '..', 'src');

const walk = (dir, acc = []) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(js|jsx)$/.test(entry)) acc.push(full);
  }
  return acc;
};

const replacements = [
  [/from ['"]@\/features\/auth\/schemas\/auth\.schema['"]/g, "from '@/features/auth/schemas/auth.schema'"],
  [/from ['"]\.\.\/schemas\/auth\.schema['"]/g, "from '@/features/auth/schemas/auth.schema'"],
  [/from ['"]\.\.\/schemas\/project\.schema['"]/g, "from '@/features/projects/schemas/project.schema'"],
  [/from ['"]\.\.\/stores\/useAuthStore['"]/g, "from '@/features/auth/store/useAuthStore'"],
  [/from ['"]\.\.\/store\/useAuthStore['"]/g, "from '@/features/auth/store/useAuthStore'"],
  [/from ['"]\.\.\/stores\/useProjectStore['"]/g, "from '@/features/projects/store/useProjectStore'"],
  [/from ['"]\.\.\/store\/useProjectStore['"]/g, "from '@/features/projects/store/useProjectStore'"],
  [/from ['"]\.\.\/stores\/useTaskStore['"]/g, "from '@/features/tasks/store/useTaskStore'"],
  [/from ['"]\.\.\/store\/useTaskStore['"]/g, "from '@/features/tasks/store/useTaskStore'"],
  [/from ['"]\.\.\/stores\/useActivityStore['"]/g, "from '@/features/activity/store/useActivityStore'"],
  [/from ['"]\.\.\/store\/useActivityStore['"]/g, "from '@/features/activity/store/useActivityStore'"],
  [/from ['"]\.\.\/stores\/useTeamStore['"]/g, "from '@/features/team/store/useTeamStore'"],
  [/from ['"]\.\.\/store\/useTeamStore['"]/g, "from '@/features/team/store/useTeamStore'"],
  [/from ['"]\.\.\/stores\/useNotificationStore['"]/g, "from '@/features/notifications/store/useNotificationStore'"],
  [/from ['"]\.\.\/store\/useNotificationStore['"]/g, "from '@/features/notifications/store/useNotificationStore'"],
  [/from ['"]\.\.\/stores\/usePomodoroStore['"]/g, "from '@/features/pomodoro/store/usePomodoroStore'"],
  [/from ['"]\.\.\/store\/usePomodoroStore['"]/g, "from '@/features/pomodoro/store/usePomodoroStore'"],
  [/from ['"]\.\.\/stores\/useUIStore['"]/g, "from '@/shared/lib/store/useUIStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useAuthStore['"]/g, "from '@/features/auth/store/useAuthStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useProjectStore['"]/g, "from '@/features/projects/store/useProjectStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useTaskStore['"]/g, "from '@/features/tasks/store/useTaskStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useActivityStore['"]/g, "from '@/features/activity/store/useActivityStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useTeamStore['"]/g, "from '@/features/team/store/useTeamStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useNotificationStore['"]/g, "from '@/features/notifications/store/useNotificationStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/usePomodoroStore['"]/g, "from '@/features/pomodoro/store/usePomodoroStore'"],
  [/from ['"]\.\.\/\.\.\/stores\/useUIStore['"]/g, "from '@/shared/lib/store/useUIStore'"],
  [/from ['"]\.\.\/components\/ui\//g, "from '@/shared/components/ui/"],
  [/from ['"]\.\.\/\.\.\/components\/ui\//g, "from '@/shared/components/ui/"],
  [/from ['"]\.\.\/hooks\//g, "from '@/shared/hooks/"],
  [/from ['"]\.\.\/\.\.\/hooks\//g, "from '@/shared/hooks/"],
  [/from ['"]\.\.\/utils\//g, "from '@/shared/utils/"],
  [/from ['"]\.\.\/\.\.\/utils\//g, "from '@/shared/utils/"],
  [/from ['"]\.\.\/utils\/constants['"]/g, "from '@/shared/config/constants'"],
  [/from ['"]\.\.\/\.\.\/utils\/constants['"]/g, "from '@/shared/config/constants'"],
  [/from ['"]\.\.\/services\/seed['"]/g, "from '@/shared/services/seed'"],
  [/from ['"]\.\.\/\.\.\/services\/seed['"]/g, "from '@/shared/services/seed'"],
  [/from ['"]\.\/middleware\/persist['"]/g, "from '@/shared/lib/store/middleware/persist'"],
  [/from ['"]\.\.\/middleware\/persist['"]/g, "from '@/shared/lib/store/middleware/persist'"],
  [/from ['"]\.\.\/utils\/idGenerator['"]/g, "from '@/shared/utils/idGenerator'"],
  [/from ['"]\.\.\/\.\.\/utils\/idGenerator['"]/g, "from '@/shared/utils/idGenerator'"],
  [/from ['"]\.\/useActivityStore['"]/g, "from '@/features/activity/store/useActivityStore'"],
  [/from ['"]\.\.\/stores\/middleware\/persist['"]/g, "from '@/shared/lib/store/middleware/persist'"],
];

const skip = (file) =>
  /shared[\\/]config[\\/](theme|navigation|constants)\.js$/.test(file) ||
  /shared[\\/]hooks[\\/]useTheme\.js$/.test(file) ||
  /shared[\\/]components[\\/]layout/.test(file) ||
  /shared[\\/]pages[\\/]NotFoundPage\.jsx$/.test(file) ||
  /shared[\\/]lib[\\/]store/.test(file);

const dirs = [join(src, 'features'), join(src, 'shared')];
let updated = 0;

for (const dir of dirs) {
  if (!statSync(dir, { throwIfNoEntry: false })) continue;
  for (const file of walk(dir)) {
    if (skip(file)) continue;
    let content = readFileSync(file, 'utf8');
    const original = content;
    for (const [pattern, replacement] of replacements) {
      content = content.replace(pattern, replacement);
    }
    if (content !== original) {
      writeFileSync(file, content);
      updated++;
    }
  }
}

console.log(`Updated ${updated} files`);
