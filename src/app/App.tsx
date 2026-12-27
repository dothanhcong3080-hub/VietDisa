import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext';
import { AppDataProvider } from '../features/learning/dataService';
import { OfflineIndicator } from '../components/navigation/OfflineIndicator';
import { router } from './router';

export function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <RouterProvider router={router} />
        <OfflineIndicator />
      </AppDataProvider>
    </AuthProvider>
  );
}

export default App;
