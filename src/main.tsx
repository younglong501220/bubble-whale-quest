import './fixedRaf';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './landscapeFit'; // 手機橫放時遊戲畫面縮成一屏、按鈕浮在兩側
import './fitZoom'; // 手機上把遊戲區縮放到一屏

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
