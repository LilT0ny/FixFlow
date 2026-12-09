import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppProvider, useAppContext } from './store/AppContext';
import { SettingsProvider } from './store/SettingsContext';
import { ThemeProvider } from './store/ThemeContext';
import { ToastProvider } from './store/ToastContext';
import { Login } from './pages/Login';
import { NotFound } from './pages/NotFound';
import { useAuth } from './hooks/useAuthSaaS';
import { ALL_MODULES, MODULE_ROUTES, type ModuleKey } from './constants/modules';
import { LegalConsentGate } from './components/legal/LegalConsentGate';
import { CookieBanner, ConsentedAnalytics } from './components/legal/CookieBanner';

// Carga diferida por pantalla: el login no descarga gráficos, Excel, etc.
const named = <T extends Record<string, unknown>, K extends keyof T>(load: () => Promise<T>, key: K) =>
  lazy(() => load().then(m => ({ default: m[key] as React.ComponentType })));

const AdminLayout = named(() => import('./layouts/AdminLayout'), 'AdminLayout');
const MasterAdminLayout = named(() => import('./layouts/MasterAdminLayout'), 'MasterAdminLayout');
const DashboardFeature = named(() => import('./features/Dashboard/DashboardFeature'), 'DashboardFeature');
const CashRegisterFeature = named(() => import('./features/CashRegister/CashRegisterFeature'), 'CashRegisterFeature');
const ReportsFeature = named(() => import('./features/Reports/ReportsFeature'), 'ReportsFeature');
const ClientsFeature = named(() => import('./features/Clients/ClientsFeature'), 'ClientsFeature');
const InventoryFeature = named(() => import('./features/Inventory/InventoryFeature'), 'InventoryFeature');
const SettingsFeature = named(() => import('./features/Settings/SettingsFeature'), 'SettingsFeature');
const MasterAdminDashboard = named(() => import('./features/MasterAdmin/MasterAdminDashboard'), 'MasterAdminDashboard');
const SessionsPage = named(() => import('./features/MasterAdmin/SessionsPage'), 'SessionsPage');
const ClientStatus = named(() => import('./pages/ClientStatus'), 'ClientStatus');
const ChangePassword = named(() => import('./pages/ChangePassword'), 'ChangePassword');
const LegalPage = named(() => import('./pages/legal/LegalPage'), 'LegalPage');

const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-live="polite">
    <Loader2 className="h-6 w-6 animate-spin text-surface-500" aria-hidden="true" />
    <span className="sr-only">Cargando…</span>
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, authUser, authLoading, logout } = useAppContext();
  if (authLoading) return null; // esperar restauración de sesión antes de decidir
  if (authUser?.debe_cambiar_password) return <Navigate to="/change-password" replace />;
  if (!isAuthenticated || !authUser) return <Navigate to="/login" replace />;
  return <LegalConsentGate userId={authUser.id} onLogout={logout}>{children}</LegalConsentGate>;
};

/** Master no pasa por AppContext (isAuthenticated ahí excluye is_master a
 *  propósito), así que tiene su propio guard sobre useAuthSaaS. */
const RequireMaster = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, logout } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.is_master) return <Navigate to="/" replace />;
  return <LegalConsentGate userId={user.id} onLogout={logout}>{children}</LegalConsentGate>;
};

/** Gatea una vista según los módulos habilitados del member (owner/master nunca se restringen).
 *  Si no tiene acceso, redirige al primer módulo permitido; si no tiene ninguno, avisa en vez
 *  de generar un loop de redirecciones. */
const RequireModule = ({ module, children }: { module: ModuleKey; children: React.ReactNode }) => {
  const { canAccessModule, logout } = useAppContext();
  if (canAccessModule(module)) return <>{children}</>;

  const fallback = ALL_MODULES.find(m => m !== module && canAccessModule(m));
  if (fallback) return <Navigate to={MODULE_ROUTES[fallback]} replace />;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div>
        <p className="text-surface-900 font-semibold mb-1">Sin acceso a ningún módulo</p>
        <p className="text-sm text-surface-500 mb-4">Pedile al dueño del taller que te habilite alguna vista.</p>
        <button onClick={logout} className="text-sm text-primary-700 font-medium hover:underline">Cerrar sesión</button>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
    <ToastProvider>
    <AppProvider>
      <SettingsProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              {/* Redirigir /saas-login al login unificado */}
              <Route path="/saas-login" element={<Navigate to="/login" replace />} />
              <Route path="/change-password" element={<ChangePassword />} />
              <Route path="/status/:id" element={<ClientStatus />} />
              <Route path="/legal/:slug" element={<LegalPage />} />
              {/* Enlaces cortos habituales */}
              <Route path="/privacidad" element={<Navigate to="/legal/privacidad" replace />} />
              <Route path="/terminos" element={<Navigate to="/legal/terminos" replace />} />

              {/* Master Admin routes */}
              <Route path="/master" element={<RequireMaster><MasterAdminLayout /></RequireMaster>}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<MasterAdminDashboard />} />
                <Route path="sessions" element={<SessionsPage />} />
              </Route>

              {/* Admin routes with sidebar */}
              <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<RequireModule module="dashboard"><DashboardFeature /></RequireModule>} />
                {/* Dispositivos vive ahora en el Dashboard (ruta índice) */}
                <Route path="devices" element={<Navigate to="/" replace />} />
                {/* Nuevo ingreso vive ahora como modal en el Dashboard */}
                <Route path="check-in" element={<Navigate to="/" replace />} />
                <Route path="clients" element={<RequireModule module="clientes"><ClientsFeature /></RequireModule>} />
                <Route path="inventory" element={<RequireModule module="inventario"><InventoryFeature /></RequireModule>} />
                <Route path="cash" element={<RequireModule module="caja"><CashRegisterFeature /></RequireModule>} />
                <Route path="reports" element={<RequireModule module="reportes"><ReportsFeature /></RequireModule>} />
                <Route path="settings" element={<RequireModule module="configuracion"><SettingsFeature /></RequireModule>} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <CookieBanner />
          <ConsentedAnalytics />
        </BrowserRouter>
      </SettingsProvider>
    </AppProvider>
    </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
