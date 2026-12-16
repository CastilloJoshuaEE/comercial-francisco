import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Clientes from './pages/Clientes.jsx';
import Abonos from './pages/Abonos.jsx';
import Cortes from './pages/Cortes.jsx';
import Auditoria from './pages/Auditoria.jsx';
import Usuarios from './pages/Usuarios.jsx';

export default function App() {
  const { user, esAdmin } = useAuth();
  if (!user) return <Login />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="abonos" element={<Abonos />} />
        <Route path="cortes" element={<Cortes />} />
        <Route path="auditoria" element={esAdmin ? <Auditoria /> : <Navigate to="/" replace />} />
        <Route path="usuarios" element={esAdmin ? <Usuarios /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
