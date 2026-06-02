export default function Alert({ type = "info", title, message }) {
  if (!message && !title) return null;

  return (
    <div className={`alert alert-${type}`}>
      {title && <strong>{title}</strong>}
      {message && <p>{message}</p>}
    </div>
  );
}
