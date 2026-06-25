import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Titik masuk utama aplikasi React.
// Merender komponen App dalam StrictMode untuk deteksi potensi masalah.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
