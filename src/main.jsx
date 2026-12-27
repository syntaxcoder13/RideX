import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App.jsx';

import './styles/ridex-hero.css';
import './styles/ridex-welcome.css';
import './styles/ridex-coach.css';
import './styles/ridex-wireframe-story.css';
import './styles/ridex-testimonials.css';
import './styles/ridex-footer.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
