const escapeMarkdown = (value) =>
  String(value)
    .replaceAll('\\', '\\\\')
    .replaceAll('`', '\\`')
    .replaceAll('*', '\\*')
    .replaceAll('_', '\\_')
    .replaceAll('~', '\\~')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const requireExportValue = (value, name) => {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Export data is missing ${name}`);
  }

  return value;
};

const buildRetroMarkdown = ({ retro, cards, actions }) => {
  const id = requireExportValue(retro.id, 'retro.id');
  const date = requireExportValue(retro.date, 'retro.date');
  const theme = requireExportValue(retro.theme, 'retro.theme');
  const style = requireExportValue(retro.style, 'retro.style');

  if (!Array.isArray(cards) || !Array.isArray(actions)) {
    throw new Error('Export data must contain cards and actions arrays');
  }

  const cardsByCategory = cards.reduce((groups, card) => {
    const category = requireExportValue(card.category, 'card.category');
    const text = requireExportValue(card.text, 'card.text');
    const categoryCards = groups.get(category) ?? [];
    categoryCards.push(`- ${escapeMarkdown(text)}`);
    groups.set(category, categoryCards);
    return groups;
  }, new Map());

  const cardMarkdown = [...cardsByCategory.entries()]
    .map(([category, categoryCards]) => `### ${escapeMarkdown(category)}\n\n${categoryCards.join('\n')}`)
    .join('\n\n');

  const actionMarkdown = actions
    .map((action) => {
      const text = requireExportValue(action.text, 'action.text');
      return `- [${action.completed ? 'x' : ' '}] ${escapeMarkdown(text)}`;
    })
    .join('\n');

  return [
    `## Retro ${escapeMarkdown(date)} (${escapeMarkdown(id)})`,
    '',
    `Theme: ${escapeMarkdown(theme)}`,
    `Style: ${escapeMarkdown(style)}`,
    '',
    '### Cards',
    '',
    cardMarkdown || 'No cards were submitted.',
    '',
    '### Actions',
    '',
    actionMarkdown || 'No actions were recorded.',
    '',
    '<!-- retro-export -->',
  ].join('\n');
};

const createExportFilename = (retroId) => `retro-${retroId}.md`;

export { buildRetroMarkdown, createExportFilename };
