import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '@fontsource-variable/inter';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import './styles/globals.css';
import AppRoutes from './routes/AppRoutes';
import { testarProdutosService } from './tests/testeProdutosService';
import { testarCategoriasService } from './tests/testeCategoriasService';

testarCategoriasService();

gsap.registerPlugin(useGSAP, ScrollTrigger);


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
);
