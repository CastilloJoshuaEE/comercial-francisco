import { useAuth } from '../context/AuthContext.jsx';
import { BTN, Modal } from './ui.jsx';

const GLOSARIO = 'Deuda inicial: monto del crédito otorgado. Saldo pendiente: deuda inicial menos abonos. Saldo por corte: saldo calculado a la fecha de corte.';

const AYUDAS = {
  '/': ['Resumen de cartera', `Muestra la cartera activa, lo recaudado hoy, los clientes por vencer y los morosos. Busque por nombre o cédula y filtre por estado. ${GLOSARIO}`],
  '/clientes': ['Clientes', `Para registrar un cliente son obligatorios la cédula (10 dígitos numéricos), los nombres y apellidos y el teléfono; dirección y correo son opcionales. No se permiten cédulas duplicadas. ${GLOSARIO}`],
  '/abonos': ['Abonos', 'Todo abono queda registrado con fecha, hora, monto y usuario, y emite un comprobante. La anulación solo procede con autorización del administrador y queda en la bitácora.'],
  '/cortes': ['Cortes y notificaciones', 'El saldo por corte es el saldo a la fecha de corte; las cuotas vencidas se liquidan al abonar. Las notificaciones se generan según la anticipación configurada y no sustituyen la comunicación directa con el cliente.'],
  '/auditoria': ['Bitácora de auditoría', 'Registra fecha y hora, usuario, rol, acción, detalle y terminal de cada operación: abonos, créditos, consultas de saldo y anulaciones.'],
  '/usuarios': ['Usuarios y roles', 'Solo el administrador gestiona usuarios y permisos. Si alguien olvida su contraseña, use Restablecer contraseña.'],
};

export default function AyudaModal({ ruta, onClose }) {
  const { user, esAdmin } = useAuth();
  const [titulo, texto] = AYUDAS[ruta] || AYUDAS['/'];
  return (
    <Modal titulo={`Ayuda: ${titulo}`} subtitulo="Ayuda contextual" onClose={onClose} pie={<button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Entendido</button>}>
      <p className="text-sm text-slate-600">{texto}</p>
      <p className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-600">
        <b>Su rol ({user.rolNombre}):</b>{' '}
        {esAdmin
          ? 'acceso a todas las acciones, incluida la anulación de abonos, la configuración de cortes y notificaciones y la auditoría.'
          : 'puede registrar clientes y abonos y consultar saldos, cortes y alertas.'}
      </p>
      <p className="text-xs text-slate-500">Los campos marcados con * son obligatorios.</p>
    </Modal>
  );
}
