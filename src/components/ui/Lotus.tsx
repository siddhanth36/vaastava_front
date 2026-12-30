/**
 * Fine-line lotus — a restrained ornamental accent. Strokes use currentColor, so the parent sets the tone.
 * With `draw`, it joins the shared scroll-motion system ([data-draw]) and its strokes draw on enter.
 */
export function Lotus({ className = "", draw = true, strokeWidth = 0.8 }: { className?: string; draw?: boolean; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 200 124"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...(draw ? { "data-draw": "" } : {})}
    >
      {/* centre petal */}
      <path d="M100 8C121 36 121 76 100 104C79 76 79 36 100 8Z" />
      <path d="M100 30V96" opacity=".45" />
      {/* inner petals */}
      <path d="M100 104C128 94 156 70 166 38C136 44 112 68 100 104Z" />
      <path d="M100 104C72 94 44 70 34 38C64 44 88 68 100 104Z" />
      {/* outer petals */}
      <path d="M100 104C140 108 178 96 196 72C164 68 128 82 100 104Z" />
      <path d="M100 104C60 108 22 96 4 72C36 68 72 82 100 104Z" />
      {/* water lines */}
      <path d="M44 114H156M74 121H126" opacity=".6" />
    </svg>
  );
}
