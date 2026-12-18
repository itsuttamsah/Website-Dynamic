import DOMPurify from 'dompurify';

const RICH_TEXT_TAGS = [
  'a', 'blockquote', 'br', 'dd', 'div', 'dl', 'dt', 'em', 'h2', 'h3', 'h4',
  'hr', 'li', 'ol', 'p', 'pre', 's', 'span', 'strong', 'sub', 'sup', 'table',
  'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul',
];

export const sanitizeRichText = (content) => DOMPurify.sanitize(
  typeof content === 'string' ? content : '',
  {
    ALLOWED_TAGS: RICH_TEXT_TAGS,
    ALLOWED_ATTR: ['colspan', 'href', 'rowspan', 'scope'],
    ALLOW_DATA_ATTR: false,
  }
);
