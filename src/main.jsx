import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux';
import './global.jsx';
import store from './store';
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'

// Note: Agora provider has been removed in favor of LiveKit which is handled 
// locally within the VideoChat component for better modularity.

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)
