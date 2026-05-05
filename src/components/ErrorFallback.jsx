import React from 'react';

const ErrorFallback = ({ message, onRetry }) => {
  return (
    <div className="error-container">
      <p>{message || "We couldn't reach the oracle of wisdom."}</p>
      <button className="retry-button" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
};

export default ErrorFallback;
