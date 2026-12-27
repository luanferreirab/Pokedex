import React from 'react';
import { createRoot } from 'react-dom/client';
import { IonApp, setupIonicReact } from '@ionic/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import App from './App';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import './theme/variables.css';
import './theme/global.css';

setupIonicReact({ mode: 'md' });
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 1000 * 60 * 30, gcTime: 1000 * 60 * 60 * 24, retry: 2 } } });
const persister = createSyncStoragePersister({ storage: window.localStorage });
void persistQueryClient({ queryClient, persister, maxAge: 1000 * 60 * 60 * 24 * 7 });

createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={queryClient}><IonApp><App /></IonApp></QueryClientProvider></React.StrictMode>);
