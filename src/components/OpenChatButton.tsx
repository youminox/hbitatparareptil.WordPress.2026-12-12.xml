"use client";

export default function OpenChatButton({
  label = "Consultar al Asesor IA",
  className = "btn btn-primary",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("rh-open-chat"))}
    >
      <span>💬</span>
      <span>{label}</span>
    </button>
  );
}
