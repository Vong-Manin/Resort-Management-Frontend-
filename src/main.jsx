/**
 * React entrypoint. Mounts the root <App /> component into #root
 * and loads global Tailwind styles from src/index.css.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
