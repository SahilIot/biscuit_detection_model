export default function Card({ title, action, children, className = "" }) {
  return (
    <section className={"card " + className}>
      {(title || action) && (
        <div className="card-head">
          <h3>{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
