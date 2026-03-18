import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import FeldtypenUebersichtPage from '@/pages/FeldtypenUebersichtPage';
import KategoriePage from '@/pages/KategoriePage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="feldtypen-uebersicht" element={<FeldtypenUebersichtPage />} />
          <Route path="kategorie" element={<KategoriePage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}