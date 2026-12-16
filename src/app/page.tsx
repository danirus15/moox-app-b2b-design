import MooxSplash from "@/components/MooxSplash";

/** App entry ("/"): MOOX splash first, then the Welcome (login) screen. */
export default function Home() {
  return <MooxSplash next="/onboarding/login" />;
}
