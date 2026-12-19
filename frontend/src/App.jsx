import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { EquiBalanceProvider } from './context/EquiBalanceContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MyGroupsPage from './pages/MyGroupsPage';
import GroupDetailsPage from './pages/GroupDetailsPage';
import AddExpensePage from './pages/AddExpensePage';
import SmartSettlementPage from './pages/SmartSettlementPage';
import ExpenseHistoryPage from './pages/ExpenseHistoryPage';
import TripSummaryPage from './pages/TripSummaryPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <EquiBalanceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/groups" element={<MyGroupsPage />} />
          <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
          <Route path="/add-expense" element={<AddExpensePage />} />
          <Route path="/settlement" element={<SmartSettlementPage />} />
          <Route path="/history" element={<ExpenseHistoryPage />} />
          <Route path="/summary" element={<TripSummaryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
    </EquiBalanceProvider>
  );
}
