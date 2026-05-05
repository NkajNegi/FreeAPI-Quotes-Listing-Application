import React, { useState, useEffect, useCallback } from 'react';
import QuoteCard from './components/QuoteCard';
import Loader from './components/Loader';
import ErrorFallback from './components/ErrorFallback';
import Pagination from './components/Pagination';
import QuoteModal from './components/QuoteModal';

const BASE_URL = 'https://api.freeapi.app/api/v1/public/quotes';
const ITEMS_PER_PAGE = 12;

function App() {
  const [activeTab, setActiveTab] = useState('gallery'); // 'gallery' or 'random'
  const [allQuotes, setAllQuotes] = useState([]);
  const [filteredQuotes, setFilteredQuotes] = useState([]);
  const [quotesToDisplay, setQuotesToDisplay] = useState([]);
  const [randomQuote, setRandomQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [selectedQuoteIndex, setSelectedQuoteIndex] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Initial Fetch: Load all 300 quotes for instant client-side searching
  const fetchAllQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetching all 300 quotes at once as discovered in research
      const response = await fetch(`${BASE_URL}?limit=300`);
      if (!response.ok) {
        throw new Error(`Failed to fetch gallery: ${response.statusText}`);
      }
      const json = await response.json();
      
      if (json.data && Array.isArray(json.data.data)) {
        setAllQuotes(json.data.data);
        setFilteredQuotes(json.data.data);
      } else {
        throw new Error('Invalid gallery data structure');
      }
    } catch (err) {
      console.error('Gallery Fetch Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRandomQuote = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/quote/random`);
      if (!response.ok) {
        throw new Error(`Failed to fetch random quote: ${response.statusText}`);
      }
      const json = await response.json();
      
      if (json.data) {
        setRandomQuote(json.data);
      } else {
        throw new Error('Invalid random quote data structure');
      }
    } catch (err) {
      console.error('Random Quote Fetch Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all on mount
  useEffect(() => {
    fetchAllQuotes();
  }, [fetchAllQuotes]);

  // Handle Search and Filter logic locally
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setFilteredQuotes(allQuotes);
    } else {
      const filtered = allQuotes.filter(quote => {
        const contentMatch = quote.content.toLowerCase().includes(query);
        const authorMatch = quote.author.toLowerCase().includes(query);
        const tagMatch = quote.tags && quote.tags.some(tag => tag.toLowerCase().includes(query));
        return contentMatch || authorMatch || tagMatch;
      });
      setFilteredQuotes(filtered);
    }
    setCurrentPage(1); // Reset to first page on search change
  }, [searchQuery, allQuotes]);

  // Handle Pagination logic locally
  useEffect(() => {
    const pages = Math.ceil(filteredQuotes.length / ITEMS_PER_PAGE);
    setTotalPages(pages || 1);
    
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    setQuotesToDisplay(filteredQuotes.slice(startIndex, endIndex));
  }, [currentPage, filteredQuotes]);

  // Handle auto-load random quote
  useEffect(() => {
    if (activeTab === 'random' && !randomQuote) {
      fetchRandomQuote();
    }
  }, [activeTab, randomQuote, fetchRandomQuote]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSelectedQuoteIndex(null);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    setSelectedQuoteIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const clearFilters = () => {
    setSearchQuery('');
  };

  const handleOpenModal = (index) => {
    setSelectedQuoteIndex(index);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseModal = () => {
    setSelectedQuoteIndex(null);
    document.body.style.overflow = 'auto';
  };

  const handleNextQuote = () => {
    if (selectedQuoteIndex < quotesToDisplay.length - 1) {
      setSelectedQuoteIndex(selectedQuoteIndex + 1);
    }
  };

  const handlePrevQuote = () => {
    if (selectedQuoteIndex > 0) {
      setSelectedQuoteIndex(selectedQuoteIndex - 1);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Wisdom Gallery</h1>
        <p>A curated collection of timeless thoughts and profound reflections.</p>
        
        <nav className="view-tabs">
          <button 
            className={`tab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
            onClick={() => handleTabChange('gallery')}
          >
            Gallery
          </button>
          <button 
            className={`tab-btn ${activeTab === 'random' ? 'active' : ''}`}
            onClick={() => handleTabChange('random')}
          >
            Random Quote
          </button>
        </nav>

        {activeTab === 'gallery' && (
          <div className="controls-container">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search by keyword, author, or theme (e.g. Life, Generosity)..." 
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>

            {searchQuery && (
              <button className="clear-search" onClick={clearFilters}>
                Clear Search
              </button>
            )}
          </div>
        )}
      </header>

      <main>
        {loading && allQuotes.length === 0 && !randomQuote ? (
          <Loader />
        ) : error ? (
          <ErrorFallback message={error} onRetry={activeTab === 'gallery' ? fetchAllQuotes : fetchRandomQuote} />
        ) : activeTab === 'gallery' ? (
          <>
            {quotesToDisplay.length > 0 ? (
              <>
                <section className="quote-grid">
                  {quotesToDisplay.map((quote, index) => (
                    <div key={quote.id || quote._id || Math.random()} onClick={() => handleOpenModal(index)} style={{ cursor: 'pointer' }}>
                      <QuoteCard 
                        content={quote.content} 
                        author={quote.author} 
                        tags={quote.tags}
                      />
                    </div>
                  ))}
                </section>
                <Pagination 
                  currentPage={currentPage} 
                  totalPages={totalPages} 
                  onPageChange={handlePageChange} 
                />
              </>
            ) : (
              <div className="no-results">
                <p>No quotes found matching "{searchQuery}". Try a different term or theme.</p>
                <button className="retry-button" onClick={clearFilters}>Show all quotes</button>
              </div>
            )}
          </>
        ) : (
          <section className="random-quote-view">
            {randomQuote && (
              <QuoteCard 
                content={randomQuote.content} 
                author={randomQuote.author} 
                tags={randomQuote.tags}
              />
            )}
            <button className="refresh-btn" onClick={fetchRandomQuote} disabled={loading}>
              {loading ? 'Fetching...' : 'Get Another Quote'}
            </button>
          </section>
        )}
      </main>

      {selectedQuoteIndex !== null && (
        <QuoteModal 
          quote={quotesToDisplay[selectedQuoteIndex]}
          onClose={handleCloseModal}
          onNext={handleNextQuote}
          onPrev={handlePrevQuote}
          hasNext={selectedQuoteIndex < quotesToDisplay.length - 1}
          hasPrev={selectedQuoteIndex > 0}
        />
      )}

      <footer>
        <p>&copy; {new Date().getFullYear()} Wisdom Gallery. Powered by FreeAPI.</p>
      </footer>
    </div>
  );
}

export default App;
