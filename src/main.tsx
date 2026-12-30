import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { createQueryClient } from './api/queryClient'
import { App } from './app/App'
import { LiveUpdatesProvider } from './features/live/LiveUpdates'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={createQueryClient()}>
      <BrowserRouter>
        <LiveUpdatesProvider>
          <App />
        </LiveUpdatesProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
