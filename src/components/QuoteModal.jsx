import React from 'react';

const QuoteModal = ({ quote, onClose, onNext, onPrev, hasNext, hasPrev }) => {
  if (!quote) return null;

  // Handle overlay click to close
  const handleOverlayClick = (e) => {
    if (e.target.className === 'modal-overlay') {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <button className="modal-close" onClick={onClose} aria-label="Close modal">
        &times;
      </button>

      <div className="modal-content">
        <button 
          className="modal-nav prev" 
          onClick={onPrev} 
          disabled={!hasPrev}
          aria-label="Previous quote"
        >
          &#8249;
        </button>

        <article className="modal-quote-body">
          <blockquote className="modal-quote-text">
            "{quote.content}"
          </blockquote>
          <div className="modal-quote-meta">
            <cite className="modal-quote-author">{quote.author || 'Unknown Author'}</cite>
            {quote.tags && quote.tags.length > 0 && (
              <div className="modal-quote-tags">
                {quote.tags.map((tag, index) => (
                  <span key={index} className="modal-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </article>

        <button 
          className="modal-nav next" 
          onClick={onNext} 
          disabled={!hasNext}
          aria-label="Next quote"
        >
          &#8250;
        </button>
      </div>
    </div>
  );
};

export default QuoteModal;
