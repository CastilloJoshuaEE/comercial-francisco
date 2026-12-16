import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

// "version" cambia tras cada operacion de escritura; las pantallas recargan sus datos al detectarlo
export function DataProvider({ children }) {
  const [version, setVersion] = useState(0);
  const refrescar = useCallback(() => setVersion((v) => v + 1), []);
  const valor = useMemo(() => ({ version, refrescar }), [version, refrescar]);
  return <DataContext.Provider value={valor}>{children}</DataContext.Provider>;
}
