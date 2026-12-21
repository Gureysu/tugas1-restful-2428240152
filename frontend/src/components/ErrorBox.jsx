export default function ErrorBox({ error }) {
  if (!error) return null;

  const details = Array.isArray(error.detail)
    ? error.detail
    : error.detail
      ? [error.detail]
      : [];

  return (
    <div className="error" role="alert">
      {error.message}
      {details.length > 0 && (
        <ul>
          {details.map((detail, index) => (
            <li key={`${index}-${detail}`}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
