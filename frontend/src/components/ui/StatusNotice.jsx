export default function StatusNotice({ message, error }) {
  if (!message && !error) {
    return <section className="status" aria-live="polite" />;
  }

  return (
    <section className="status" aria-live="polite">
      {message ? <p className="success">{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
