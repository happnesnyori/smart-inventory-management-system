
export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {

  return (

    <div className="stat-card">

      <div className="stat-info">

        <p className="stat-label">
          {title}
        </p>

        <h2 className="stat-value">
          {value}
        </h2>

        <p className="stat-description">
          {description}
        </p>

      </div>

      <div
        className="stat-icon"
        style={{ color: color }}
      >

        <Icon size={25} />

      </div>

    </div>

  );
}
