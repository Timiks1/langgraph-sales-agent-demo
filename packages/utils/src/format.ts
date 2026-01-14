import { BaseMessage } from '@langchain/core/messages';

/**
 * Convert array of objects to markdown table
 */
export function jsonToMdTable(
  columns: string[],
  rows: Array<Record<string, unknown>>
): string {
  if (rows.length === 0) return 'No data available.';

  const header = `| ${columns.join(' | ')} |`;
  const separator = `| ${columns.map(() => '---').join(' | ')} |`;
  const body = rows
    .map((row) => {
      const cells = columns.map((col) => String(row[col] ?? ''));
      return `| ${cells.join(' | ')} |`;
    })
    .join('\n');

  return [header, separator, body].join('\n');
}

/**
 * Format conversation history as markdown table
 */
export function formatHistoryAsTable(messages: BaseMessage[]): string {
  if (messages.length === 0) return 'No messages yet.';

  const formatted = messages.map((msg, idx) => ({
    '#': idx + 1,
    role: msg._getType(),
    content: msg.content.length > 200 ? msg.content.slice(0, 200) + '...' : msg.content,
  }));

  return jsonToMdTable(['#', 'role', 'content'], formatted);
}
