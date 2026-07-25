import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";

const Notifications = ({ items = [] }) => {
  return (
    <div className="card glass notifications">
      <div className="section-header">
        <h3 className="icon-title">
          <Icon name="bell" size={18} />
          Notifications
        </h3>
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
              <span className="notification-dot" />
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
