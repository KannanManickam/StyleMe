import './App.css';

import { useState } from 'react';

function App() {
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState({ current: 0, total: 1, status: 'waiting' });
  const [sessionId, setSessionId] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setError('');
    }
  };

  // Poll progress
  const pollProgress = async (sessionId) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/progress/${sessionId}`);
        const progressData = await response.json();
        setProgress(progressData);
        
        if (progressData.status === 'completed' && progressData.collageResult) {
          setResults(progressData.collageResult);
          setLoading(false);
          clearInterval(interval);
        } else if (progressData.status === 'error') {
          setError(progressData.error || 'Generation failed');
          setLoading(false);
          clearInterval(interval);
        }
      } catch (err) {
        console.error('Progress polling error:', err);
        clearInterval(interval);
      }
    }, 1000);
    
    return interval;
  };

  const handleGenerate = async () => {
    if (!selectedFile || !selectedGender) {
      setError('Please select a photo and gender');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);
    setProgress({ current: 0, total: 1, status: 'starting' });

    const formData = new FormData();
    formData.append('photo', selectedFile);
    formData.append('gender', selectedGender);

    try {
      const response = await fetch('http://localhost:3001/api/generate-styles', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.sessionId) {
        setSessionId(data.sessionId);
        pollProgress(data.sessionId);
      } else {
        setError(data.error || 'Failed to generate styles');
        setLoading(false);
      }
    } catch (err) {
      setError('Network error. Please check if the server is running.');
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResults(null);
    setError('');
    setSelectedGender('');
    setProgress({ current: 0, total: 1, status: 'waiting' });
    setSessionId(null);
    setLoading(false);
  };

  return (
    <div className="app">
      <div className="container">
        {/* Left Panel - Input */}
        <div className="left-panel">
          <div className="brand">
            <div className="logo">✨</div>
            <h1>Virtual Salon</h1>
          </div>
          
          <div className="input-section">
            <div className="form-group">
              <label>Select Gender</label>
              <div className="gender-buttons">
                <button
                  className={`gender-btn ${selectedGender === 'male' ? 'active' : ''}`}
                  onClick={() => setSelectedGender('male')}
                >
                  Male
                </button>
                <button
                  className={`gender-btn ${selectedGender === 'female' ? 'active' : ''}`}
                  onClick={() => setSelectedGender('female')}
                >
                  Female
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Upload Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
                id="photo-upload"
              />
              <label htmlFor="photo-upload" className="upload-btn">
                {previewUrl ? 'Change Photo' : 'Choose Photo'}
              </label>
              
              {previewUrl && (
                <div className="preview">
                  <img src={previewUrl} alt="Preview" className="preview-image" />
                </div>
              )}
            </div>

            {error && <div className="error">{error}</div>}

            <button
              onClick={handleGenerate}
              disabled={loading || !selectedFile || !selectedGender}
              className={`generate-btn ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Generating...
                </>
              ) : (
                'Generate Styles'
              )}
            </button>
          </div>
        </div>

        {/* Right Panel - Output */}
        <div className="right-panel">
          {loading ? (
            <div className="loading-container">
              <div className="loading-animation">
                <div className="loading-spinner-large"></div>
                <h3>Creating Your Styles</h3>
                <p>AI is generating 6 unique hairstyles for you...</p>
              </div>
            </div>
          ) : !results ? (
            <div className="placeholder">
              <div className="placeholder-icon">🎨</div>
              <h3>Your AI-Generated Styles</h3>
              <p>Upload a photo and select your gender to see amazing hairstyle transformations</p>
            </div>
          ) : (
            <div className="results">
              <div className="results-header">
                <h3>Your New Looks</h3>
                <button onClick={reset} className="reset-btn">
                  Try Again
                </button>
              </div>
              
              <div className="collage-container">
                {results.success ? (
                  <img 
                    src={results.imageUrl} 
                    alt="Hairstyle Collage" 
                    className="collage-image"
                  />
                ) : (
                  <div className="error-placeholder">
                    <span>⚠️</span>
                    <p>Failed to generate collage</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;