import { BTN, BTN_PRIMARIO, Modal } from './ui.jsx';

export default function ConfirmModal({ titulo, mensaje, onConfirm, onClose, textoConfirmar = 'Confirmar' }) {
  return (
    <Modal
      titulo={titulo}
      subtitulo="Esta acción quedará registrada en la bitácora"
      onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} onClick={onConfirm}>{textoConfirmar}</button></>}
    >
      <p className="text-sm text-slate-600">{mensaje}</p>
    </Modal>
  );
}
