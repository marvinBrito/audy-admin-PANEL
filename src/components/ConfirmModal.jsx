import './ConfirmModal.css';

export default function ConfirmModal({ title, description, confirmLabel, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel} aria-label="Cancelar">
          ✕
        </button>
        <div className="eyebrow">Confirmación requerida</div>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-description">{description}</p>
        <div className="modal-actions">
          <button className="modal-cancel" onClick={onCancel}>
            Cancelar
          </button>
          <button className="modal-confirm" onClick={onConfirm}>
            {confirmLabel || 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  );
}