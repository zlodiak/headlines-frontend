import { useState, useEffect } from 'react';
import loadingSvg from './loading.svg';
import './App.css';

function App() {
  const [searchValue, setSearchValue] = useState('');
  const [themes, setThemes] = useState([]);
  const [articleContent, setArticleContent] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [hasArticled, setHasArticled] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingArticle, setIsLoadingArticle] = useState(false);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    console.log('themes updated:', themes);
  }, [themes]);

  const handleSearch = async () => {
    setIsLoading(true);
    setHasArticled(false);
    try {
      const response = await fetch(
        `https://headlines-backend-production.up.railway.app/api/generate-headlines?searchValue=${encodeURIComponent(searchValue)}`
      );

      const data = await response.json();
      console.log('Headlines:', data);
      
      if (data.data) {
        setThemes(data.data);
        setHasSearched(true);
      } else {
        console.log('error recieving data');
        setThemes([]);
        setHasSearched(true);        
        setError('Некорректное название темы. Повторите попытку.');
      }
    } catch (error) {
      console.error('Error:', error);
      setThemes([]);
      setHasSearched(true);
      setError('Не удалось загрузить данные. Повторите попытку.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArticle = async (theme) => {
    setIsLoadingArticle(true);
    setHasSearched(false);
    try {
      const response = await fetch(
        `https://headlines-backend-production.up.railway.app/api/generate-article?theme=${encodeURIComponent(theme)}`
      );

      const data = await response.json();
      console.log('article:', data);
      
        if (data.data) {
          setArticleContent(data.data);
          setHasArticled(true);
        } else {
          console.log('error recieving data');
        }
    } catch (error) {
      console.error('Error:', error);
      setThemes([]);
      setHasSearched(true);
      setError('Не удалось загрузить данные. Повторите попытку.');
    } finally {
      setIsLoadingArticle(false);
      setHasSearched(false);
    }
  };  

  return (
    <div className="App">
      <header className="App-header">
        Генератор креативных заголовков
      </header>

      <main className="App-main">       
        <form className="search-container" onSubmit={handleSearch}>
          <input
            type="text"
            maxLength='100'
            className="search-input"
            placeholder="Введите тему..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <button className="search-button" onClick={handleSearch} disabled={!searchValue || isLoading}>
            {isLoading ? (
              <span className="spinner">
                <img className="loader" src={loadingSvg} alt="" />
              </span>
            ) : (
              'Сгенерировать заголовки'
            )}
          </button>
        </form>

        {hasSearched && (
          <div className="results-container">
            <pre>
              <ol>
                {Object.entries(themes).map(([key, value]) => (
                  <li key={key}>
                    {value} <button type="button" className="article-button" onClick={() => handleArticle(value)}>
                        Сгенерировать статью
                      </button>
                  </li>
                ))}                
              </ol>              
            </pre>
          </div>
        )}

        {!hasSearched && isLoadingArticle ? (
          <div className="load-area">
            <img className="loader large" src={loadingSvg} alt="" />
          </div>
        ) : ''}

        {hasArticled && (
          <div className="results-container">
            {!isLoadingArticle && (
              <textarea
                className="article-area"
                value={articleContent}
                readOnly
              />  
            )}     
          </div>
        )}               
      </main>

      {error && (
        <div className="snackbar" role="alert">
          <span>{error}</span>
          <button className="snackbar-close" onClick={() => setError(null)}>×</button>
        </div>
      )}

      <footer className="App-footer">
        © {currentYear}
      </footer>
    </div>
  );
}

export default App;
