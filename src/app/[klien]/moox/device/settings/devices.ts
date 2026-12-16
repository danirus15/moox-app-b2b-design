/** Per-glasses metadata for the settings screens, keyed by `?device=` query param. */
export type SettingsDevice = {
  id: "axela" | "axaka";
  name: string;
  model: string;
  image: string;
  /** Axaka is audio-only; Axela captures photo/video + audio. */
  audioOnly: boolean;
};

export const settingsDevices: Record<string, SettingsDevice> = {
  axela: {
    id: "axela",
    name: "MOO Axelaxxx",
    model: "Axela",
    image: "/img/kacamata-axela.png",
    audioOnly: false,
  },
  axaka: {
    id: "axaka",
    name: "MOO Axaka",
    model: "Axaka",
    image: "/img/kacamata-axaka.png",
    audioOnly: true,
  },
};

export function getSettingsDevice(id: string | null): SettingsDevice {
  return settingsDevices[id ?? "axela"] ?? settingsDevices.axela;
}

/** Query suffix that carries the device through to sub-pages (empty for the default Axela). */
export function deviceQuery(id: string): string {
  return id === "axela" ? "" : `?device=${id}`;
}
