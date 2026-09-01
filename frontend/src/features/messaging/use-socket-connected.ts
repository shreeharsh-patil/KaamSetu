"use client";

import { useSyncExternalStore } from "react";
import { connectSocket, getSocket } from "@/lib/socket/socket-client";

function subscribe(onChange: () => void) {
  const socket = getSocket();
  connectSocket();
  socket.on("connect", onChange);
  socket.on("disconnect", onChange);
  return () => {
    socket.off("connect", onChange);
    socket.off("disconnect", onChange);
  };
}

export const useSocketConnected = () =>
  useSyncExternalStore(
    subscribe,
    () => getSocket().connected,
    () => false
  );
