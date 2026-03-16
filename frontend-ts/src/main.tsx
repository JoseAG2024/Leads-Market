import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const initDarkMode = () => {
  const darkMode = localStorage.getItem('darkMode') === 'true'
  if (darkMode) {
    document.documentElement.classList.add('dark')
  }
}

initDarkMode()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)