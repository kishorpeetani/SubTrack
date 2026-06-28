import { Link } from "react-router-dom";

const Notifications = ({ items = [] }) => {
  return (
    <div className="card glass notifications">
      <div className="section-header">
        <h3>Notifications</h3>
        <Link className="text-link" to="/notifications">
          Open
        </Link>
      </div>

      {!items.length ? (
        <p className="muted">You are all caught up. No new notifications.</p>
      ) : (
        <ul>
          {items.slice(0, 4).map((item) => (
            <li key={item._id} className={`notification-item ${item.read ? "read" : ""}`}>
              <div>
                <div className="notification-title">{item.title}</div>
                <div className="muted">{item.message}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Notifications;
