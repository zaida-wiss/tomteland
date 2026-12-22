// Flyttar korten på projekttavlan så att de följer ärendenas status (se docs/PROJECT_BOARD.md).
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const OWNER = 'zaida-wiss';
const REPO = `${OWNER}/tomteland`;
const PROJECT = '9';

const COLUMNS = {
  'status: blockers': 'Blockers',
  'status: backlog': 'Backlog',
  'status: in progress': 'In Progress',
  'status: PR': 'PR',
  'status: fail': 'Fail',
};

export function columnFor({ state, labels }) {
  if (state === 'CLOSED') return 'Done';
  return labels.map(({ name }) => COLUMNS[name]).find(Boolean) ?? 'Backlog';
}

const gh = (...args) => JSON.parse(execFileSync('gh', [...args, '--format', 'json'], { encoding: 'utf8' }));

function sync() {
  const project = gh('project', 'view', PROJECT, '--owner', OWNER);
  const field = gh('project', 'field-list', PROJECT, '--owner', OWNER).fields.find((f) => f.name === 'Status');
  const issues = JSON.parse(execFileSync('gh',
    ['issue', 'list', '-R', REPO, '--state', 'all', '--limit', '1000', '--json', 'number,url,state,labels'],
    { encoding: 'utf8' }));
  const cards = new Map(gh('project', 'item-list', PROJECT, '--owner', OWNER, '--limit', '1000').items
    .map((item) => [item.content.url, item]));

  let moved = 0;
  for (const issue of issues) {
    let card = cards.get(issue.url);
    if (!card) {
      if (issue.state === 'CLOSED') continue;
      card = gh('project', 'item-add', PROJECT, '--owner', OWNER, '--url', issue.url);
    }
    const column = columnFor(issue);
    if (card.status === column) continue;
    const option = field.options.find((o) => o.name === column);
    if (!option) throw new Error(`Kolumnen ${column} saknas på tavlan`);
    gh('project', 'item-edit', '--id', card.id, '--project-id', project.id,
      '--field-id', field.id, '--single-select-option-id', option.id);
    moved += 1;
  }
  console.log(`Flyttade ${moved} kort.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) sync();
