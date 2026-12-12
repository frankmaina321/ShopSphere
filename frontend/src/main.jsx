// Import React's StrictMode for development checks.
import { StrictMode } from 'react';

//Import the React DOM rendering functionality
import { createRoot } from 'react-dom/client';

//Import the main application components.
import App from './App.jsx'

//import global styles
import './index.css';

//Find the root HTML element and render the application.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App/>
  </StrictMode>
);
