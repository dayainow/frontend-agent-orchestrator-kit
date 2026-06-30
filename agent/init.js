const fs = require('fs');
const path = require('path');

const TEMPLATE_FILES = [
  ['config/frontend-agent.config.cjs', 'frontend-agent.config.cjs'],
  ['github-actions/frontend-quality-gate.yml', '.github/workflows/frontend-quality-gate.yml'],
  ['github-actions/api-contract-sync.yml', '.github/workflows/api-contract-sync.yml'],
  ['github-actions/ui-component-quality.yml', '.github/workflows/ui-component-quality.yml'],
  ['commands/frontend-agent-commands.md', 'docs/frontend-agent-commands.md'],
  ['agents/frontend-release-master.md', '.agents/frontend-release-master.md'],
  ['agents/api-sync-agent.md', '.agents/api-sync-agent.md'],
  ['agents/ui-component-agent.md', '.agents/ui-component-agent.md'],
];

function copyTemplate(templatesDir, cwd, source, target, force) {
  const sourcePath = path.join(templatesDir, source);
  const targetPath = path.join(cwd, target);

  if (fs.existsSync(targetPath) && !force) {
    return { target, created: false };
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.copyFileSync(sourcePath, targetPath);
  return { target, created: true };
}

function initProject(options) {
  const created = [];
  const skipped = [];

  TEMPLATE_FILES.forEach(([source, target]) => {
    const result = copyTemplate(options.templatesDir, options.cwd, source, target, options.force);
    if (result.created) {
      created.push(result.target);
    } else {
      skipped.push(result.target);
    }
  });

  return {
    created,
    skipped,
  };
}

module.exports = {
  initProject,
};
