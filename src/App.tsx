import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components';
import { HomePage, VehiclesPage, VehicleDetailPage, MaintenanceConfigsPage, ProfilesPage } from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="vehicles" element={<VehiclesPage />} />
          <Route path="vehicles/:id" element={<VehicleDetailPage />} />
          <Route path="configs" element={<MaintenanceConfigsPage />} />
          <Route path="profiles" element={<ProfilesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
