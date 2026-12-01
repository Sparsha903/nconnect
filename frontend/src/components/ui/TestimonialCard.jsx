'use client';

export function TestimonialCard({ author, text, href }) {
  const Tag = href ? 'a' : 'div';
  const initials = (author?.name || 'N')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Tag
      {...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="greview-card"
    >
      <p className="greview-text">&ldquo;{text}&rdquo;</p>
      <div className="greview-head">
        <div className="greview-avatar" aria-hidden="true">
          {initials}
        </div>
        <div>
          <h3 className="greview-name">{author.name}</h3>
          <p className="greview-handle">{author.handle}</p>
        </div>
      </div>
    </Tag>
  );
}
