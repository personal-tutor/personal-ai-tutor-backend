// Створює мітки, milestones, issues і додає їх у GitHub Project. Безпечно запускати повторно.
// Потрібно: gh CLI, `gh auth login`, `gh auth refresh -s project`.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const ORG = 'personal-tutor';
const PROJECT = 'personal-ai-tutor-project';
const tasks = JSON.parse(readFileSync(new URL('./backlog.json', import.meta.url), 'utf8'));
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();

const project = JSON.parse(gh('project', 'list', '--owner', ORG, '--format', 'json', '--limit', '100'))
  .projects.find((p) => p.title === PROJECT);
if (!project) throw new Error(`Проєкт ${PROJECT} не знайдено`);

for (const repo of new Set(tasks.map((t) => t.repo))) {
  const full = `${ORG}/${repo}`;
  const mine = tasks.filter((t) => t.repo === repo);
  for (const area of new Set(mine.map((t) => t.area))) gh('label', 'create', area, '--repo', full, '--force');

  const have = JSON.parse(gh('api', `repos/${full}/milestones?state=all&per_page=100`)).map((m) => m.title);
  for (const title of new Set(mine.map((t) => t.milestone))) {
    if (!have.includes(title)) gh('api', `repos/${full}/milestones`, '-f', `title=${title}`);
  }

  const issues = JSON.parse(gh('issue', 'list', '--repo', full, '--state', 'all', '--limit', '500', '--json', 'title,url'));
  for (const t of mine) {
    let url = issues.find((i) => i.title === t.title)?.url;
    if (!url) {
      const body = `${t.what}\n\n**Готово, коли:**\n${t.done.map((d) => `- [ ] ${d}`).join('\n')}`;
      url = gh('issue', 'create', '--repo', full, '--title', t.title, '--body', body,
        '--label', t.area, '--milestone', t.milestone);
    }
    gh('project', 'item-add', String(project.number), '--owner', ORG, '--url', url);
    console.log('OK', t.title);
  }
}
