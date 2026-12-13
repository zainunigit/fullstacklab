export default function FormMessage({ message, className = "mt-3" }) {
  if (!message?.text) return <div className={`small ${className}`} aria-live="polite" />;
  return (
    <div className={`small ${className} ${message.ok ? "text-success" : "text-danger"}`} aria-live="polite">
      {message.text}
    </div>
  );
}
