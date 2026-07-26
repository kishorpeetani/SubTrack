import Icon from "./Icon.jsx";

export const ContentContainer = ({ children, className = "" }) => (
  <div className={`content-container ${className}`.trim()}>{children}</div>
);

export const PageHeader = ({ title, subtitle, action, eyebrow }) => (
  <section className="page-header">
    <div>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
    {action && <div className="page-header-action">{action}</div>}
  </section>
);

export const SectionCard = ({
  title,
  subtitle,
  icon,
  action,
  children,
  className = "",
}) => (
  <section className={`section-card ${className}`.trim()}>
    {(title || subtitle || action) && (
      <div className="section-card-header">
        <div>
          {title && (
            <h2 className="section-title">
              {icon && <Icon name={icon} size={18} strokeWidth={1.9} />}
              {title}
            </h2>
          )}
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const AppButton = ({
  children,
  variant = "primary",
  size = "md",
  icon,
  className = "",
  ...props
}) => (
  <button
    className={`app-button ${variant} ${size} ${className}`.trim()}
    {...props}
  >
    {icon && <Icon name={icon} size={18} strokeWidth={2} />}
    {children}
  </button>
);

export const IconButton = ({ icon, label, className = "", ...props }) => (
  <button
    className={`icon-button ${className}`.trim()}
    aria-label={label}
    title={label}
    {...props}
  >
    <Icon name={icon} size={18} strokeWidth={1.9} />
  </button>
);

export const AppInput = ({ icon, className = "", ...props }) => (
  <div className={`app-input ${icon ? "with-icon" : ""} ${className}`.trim()}>
    {icon && <Icon name={icon} size={17} strokeWidth={1.9} />}
    <input {...props} />
  </div>
);

export const StatusBadge = ({ status = "active", children }) => (
  <span className={`status-badge ${status}`}>{children || status}</span>
);

export const MetricCard = ({
  icon,
  title,
  value,
  supportingText,
  trend,
  tone = "primary",
}) => (
  <article className={`metric-card tone-${tone}`}>
    <div className="metric-card-top">
      <span className="metric-icon">
        <Icon name={icon} size={18} strokeWidth={1.9} />
      </span>
      {trend && <span className="trend-badge">{trend}</span>}
    </div>
    <div className="metric-title">{title}</div>
    <div className="metric-value">{value}</div>
    {supportingText && <div className="metric-support">{supportingText}</div>}
  </article>
);

export const EmptyState = ({ icon = "Inbox", title, description, action }) => (
  <div className="empty-state">
    <span className="empty-icon">
      <Icon name={icon} size={28} strokeWidth={1.8} />
    </span>
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action}
  </div>
);
