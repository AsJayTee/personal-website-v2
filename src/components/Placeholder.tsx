/**
 * Reserves the space for an image that hasn't been added yet. Deliberately empty, so nothing
 * unfinished can ship by accident; `label` only names the image in the markup for whoever adds it.
 */
export default function Placeholder({ label, ratio = "16/10" }: { label: string; ratio?: string }) {
  return (
    <figure
      data-image-slot={label}
      aria-hidden="true"
      className="rounded-2xl border border-line bg-raised"
      style={{ aspectRatio: ratio }}
    />
  );
}
