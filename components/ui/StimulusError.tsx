// Shown in place of a stimulus when the pictures could not be loaded.
export default function StimulusError() {
  return (
    <p role="alert" className="p-4 text-sm text-ink">
      The pictures could not be loaded. Please check your internet connection and try again.
    </p>
  );
}