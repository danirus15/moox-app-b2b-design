import MooxSplash from "@/components/MooxSplash";

/** /moox: same splash as the app entry, then the Welcome screen. */
export default function MooxSplashPage() {
  return <MooxSplash next="/onboarding/login" />;
}
