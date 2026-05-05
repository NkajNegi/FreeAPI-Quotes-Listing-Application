import React from 'react';

const QuoteCard = ({ content, author, tags = [] }) => {
  return (
    <article className="quote-card">
      <blockquote className="quote-content">
        "{content}"
      </blockquote>
      <div className="quote-meta">
        <cite className="quote-author">
          {author || 'Unknown Author'}
        </cite>
        {tags && tags.length > 0 && (
          <div className="quote-tags">
            {tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export default QuoteCard;
