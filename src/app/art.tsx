// Vector art from the Kecek Doop canvas (component KecekMark and the icons).

const PETAL =
  "M32 27C26.5 23.5 24.3 16.5 26.6 12.8Q29.6 11.2 32 6.8Q34.4 11.2 37.4 12.8C39.7 16.5 37.5 23.5 32 27Z";
const VEIN = "M32 23C31.1 19.5 31.3 15.5 32 12C32.7 15.5 32.9 19.5 32 23Z";
const ANGLES = [0, 72, 144, 216, 288];

export type MarkTone = "kelantan" | "gold" | "reverse";

// Speech bubble (kecek = to talk) holding a five-petal batik bunga raya.
export function KecekMark({ tone }: { tone: MarkTone }) {
  return (
    <svg className="mark" data-tone={tone} viewBox="0 0 64 64" aria-hidden="true">
      <path
        className="b"
        d="M18 4h28a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H28l-12 10v-10.4A14 14 0 0 1 4 36V18A14 14 0 0 1 18 4z"
      />
      <g className="m">
        {ANGLES.map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a} 32 27)`} />
        ))}
      </g>
      <g className="b">
        {ANGLES.map((a) => (
          <path key={a} d={VEIN} transform={`rotate(${a} 32 27)`} />
        ))}
        <circle cx="32" cy="27" r="3.4" />
      </g>
      <circle className="m" cx="32" cy="27" r="1.5" />
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg className="arr" viewBox="0 0 20 12" width="18" height="11" aria-hidden="true">
      <path d="M1 6h16m-4-4.5L17.5 6 13 10.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg className="ico" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 9v5M10 6.2v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ThumbIcon({ down }: { down?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={down ? "M7 13V4H4v9zM7 13l4 8c1.7 0 2.6-1.2 2.4-2.8L13 15h5.2c1.3 0 2.2-1.2 1.9-2.4l-1.7-7c-.2-1-1.1-1.6-2-1.6H7" : "M7 11v9H4v-9zM7 11l4-8c1.7 0 2.6 1.2 2.4 2.8L13 9h5.2c1.3 0 2.2 1.2 1.9 2.4l-1.7 7c-.2 1-1.1 1.6-2 1.6H7"} />
    </svg>
  );
}
