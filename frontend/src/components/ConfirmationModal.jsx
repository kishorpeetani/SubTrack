import Icon from "./Icon.jsx";

const ConfirmationModal = ({ item, onConfirm, onClose }) => {
  if (!item) return null;

  return (
    <div className="modal-panel card">
      <div className="modal-actions">
        <h2>Confirm Deletion</h2>
        <button className="icon-button close-button" onClick={onClose}>
          <Icon name="X" size={18} />
        </button>
      </div>
      <p>
        Are you sure you want to delete <strong>{item.name}</strong>? This
        action cannot be undone.
      </p>
      <div className="modal-actions">
        <button className="ghost-button" onClick={onClose}>
          Cancel
        </button>
        <button className="primary-button danger" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default ConfirmationModal;
