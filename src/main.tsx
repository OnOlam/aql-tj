import {createRoot} from 'react-dom/client'
import '@fontsource-variable/noto-sans'; import '@fontsource-variable/noto-serif'; import './index.css'; import './lib/install'; import App from './App'
createRoot(document.getElementById('root')!).render(<App/>)
if('serviceWorker' in navigator&&import.meta.env.PROD){const had=!!navigator.serviceWorker.controller;addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!sessionStorage.getItem('imo-r')){sessionStorage.setItem('imo-r','1');location.reload()}})}
