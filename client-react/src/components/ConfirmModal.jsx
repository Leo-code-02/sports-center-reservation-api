import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
    isOpen,
    title = 'Confirmar acción',
    message,
    confirmText = 'Confirmar',
    onConfirm,
    onCancel,
}) {
    if (!isOpen) return null;

    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title-row">
                        <AlertTriangle size={20} color="var(--color-orange)" />
                        <h3>{title}</h3>
                    </div>
                    <button onClick={onCancel} className="btn-icon-muted" aria-label="Cerrar">
                        <X size={18} />
                    </button>
                </div>
                <p className="modal-body">{message}</p>
                <div className="modal-footer">
                    <button type="button" onClick={onCancel} className="btn-secondary">
                        Cancelar
                    </button>
                    <button type="button" onClick={onConfirm} className="btn-danger">
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}