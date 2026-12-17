import MooxSplash from "@/components/MooxSplash";

/** /moox: same splash as the app entry plus the client's logo, then the Welcome screen. */
export default function MooxSplashPage() {
  return <MooxSplash next="/onboarding/login" showClient />;
}
