type NineuEmblemProps = {
  className?: string;
  variant?: "telemetry" | "loader" | "brand" | "boot";
};

export default function NineuEmblem({
  className = "",
  variant = "telemetry",
}: NineuEmblemProps) {
  return (
    <span
      className={`nineu-emblem emblem-${variant}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <i className="emblem-aperture" />
      <i className="emblem-orbit emblem-orbit-a" />
      <i className="emblem-orbit emblem-orbit-b" />
      <span className="emblem-glyph"><i /><i /><i /></span>
      <b className="emblem-beacon" />
      <small>N/1124</small>
    </span>
  );
}
