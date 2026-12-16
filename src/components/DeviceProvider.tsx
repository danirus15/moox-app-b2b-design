"use client";

import { createContext, useCallback, useContext, useState } from "react";

type DeviceContextValue = {
  connected: boolean;
  name: string;
  deviceName: string;
  battery: number;
  connect: (name?: string) => void;
  disconnect: () => void;
  setDeviceName: (name: string) => void;
};

const DeviceContext = createContext<DeviceContextValue>({
  connected: true,
  name: "MOO Axela",
  deviceName: "Arrad's MOOX",
  battery: 70,
  connect: () => {},
  disconnect: () => {},
  setDeviceName: () => {},
});

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(true);
  const [name, setName] = useState("MOO Axela");
  const [deviceName, setDeviceName] = useState("Arrad's MOOX");

  const connect = useCallback((next?: string) => {
    if (next) setName(next);
    setConnected(true);
  }, []);

  const disconnect = useCallback(() => setConnected(false), []);

  return (
    <DeviceContext.Provider
      value={{ connected, name, deviceName, battery: 80, connect, disconnect, setDeviceName }}
    >
      {children}
    </DeviceContext.Provider>
  );
}

export const useDevice = () => useContext(DeviceContext);
