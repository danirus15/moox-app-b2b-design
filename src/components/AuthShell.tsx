/* Fixed background image + MOO logo + bottom white card. Shared by onboarding auth pages. */
export default function AuthShell({
  children,
  imageHeight,
}: {
  children: React.ReactNode;
  /** Fixed banner height in px. Omit for a full-screen background. */
  imageHeight?: number;
}) {
  const imgBase =
    "fixed inset-x-0 top-0 z-0 mx-auto w-full max-w-[402px] h-5/8 object-cover object-top";
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Fixed background image — behind the content, stays put on scroll */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/bg-auth.webp"
        alt=""
        aria-hidden="true"
        className={imageHeight ? imgBase : `${imgBase} bottom-0`}
        style={imageHeight ? { height: imageHeight } : undefined}
      />

      {/* Logo */}
      <div className="relative z-10 flex justify-center pt-12 pb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo-moo.svg" alt="MOO" className="h-7 w-auto" />
      </div>

      {/* Spacer pushes the card to the bottom */}
      <div className="relative z-10 flex-1" />

      {/* Bottom sheet card */}
      <div className="relative z-10 rounded-t-[36px] bg-white/85 backdrop-blur-sm px-7 pb-6 pt-6 shadow-[0_-12px_40px_rgba(0,0,0,0.14)] dark:bg-card">
        {children}
      </div>
    </div>
  );
}
