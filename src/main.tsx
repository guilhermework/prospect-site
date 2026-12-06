import './core/earlyUniverse'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/base.css'
import './styles/tailwind.css'
import './styles/sections.css'
import './styles/natal.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
