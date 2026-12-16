import { useState } from 'react';
import { authApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { BTN, BTN_PRIMARIO, Campo, INPUT, Modal } from './ui.jsx';

export default function CambiarClaveModal({ onClose }) {
  const toast = useToast();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');

  const guardar = async () => {
    if (!actual || !nueva) return toast('Complete los campos obligatorios.', 'error');
    if (nueva.length < 8) return toast('La contraseña debe tener al menos 8 caracteres.', 'error');
    if (nueva !== repetir) return toast('La confirmación no coincide con la nueva contraseña.', 'error');
    try {
      await authApi.cambiarClave(actual, nueva);
      toast('Contraseña actualizada.');
      onClose();
    } catch (e) {
      toast(msgError(e), 'error');
    }
  };

  return (
    <Modal titulo="Cambiar contraseña" subtitulo="Las contraseñas son personales e intransferibles" onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} onClick={guardar}>Guardar contraseña</button></>}>
      <Campo etiqueta="Contraseña actual" requerido><input type="password" autoComplete="current-password" className={INPUT} value={actual} onChange={(e) => setActual(e.target.value)} /></Campo>
      <Campo etiqueta="Nueva contraseña" requerido ayuda="Mínimo 8 caracteres."><input type="password" autoComplete="new-password" className={INPUT} value={nueva} onChange={(e) => setNueva(e.target.value)} /></Campo>
      <Campo etiqueta="Repetir nueva contraseña" requerido><input type="password" autoComplete="new-password" className={INPUT} value={repetir} onChange={(e) => setRepetir(e.target.value)} /></Campo>
    </Modal>
  );
}
