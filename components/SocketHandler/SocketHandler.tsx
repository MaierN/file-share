import {
  useEffect,
  ReactNode,
  useState,
  createContext,
  useContext,
  useEffectEvent,
} from "react";
import { flushSync } from "react-dom";
import { Socket } from "socket.io-client";
import io from "socket.io-client";
import {
  ClientToServerEvents,
  ServerToClientEvents,
  ServerMessage,
} from "../../shared/types";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";
import { ClientState } from "../../backend/syncState";
import { produce } from "immer";
import { applyPatch, Operation } from "fast-json-patch";
import { toast } from "react-toastify";
import { useRouter } from "next/router";

const SocketContext = createContext<
  | {
      serverState: ClientState;
      socket: Socket<ServerToClientEvents, ClientToServerEvents>;
    }
  | undefined
>(undefined);

function useSocketContext() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("no SocketContext.Provider found");
  }
  return context;
}

function SocketHandler({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<
    Socket<ServerToClientEvents, ClientToServerEvents> | undefined
  >(undefined);
  const [serverState, _setServerState] = useState<ClientState | undefined>(
    undefined,
  );
  const router = useRouter();

  const redirectToPath = useEffectEvent((path: string) => {
    console.log("redirecting to", path);
    router.replace(path);
  });

  useEffect(() => {
    console.log("waking up server...");
    fetch("/api/socket");
  }, []);

  useEffect(() => {
    function setServerState(arg: Parameters<typeof _setServerState>[0]) {
      flushSync(() => {
        _setServerState(arg);
      });
    }

    console.log("connecting...");
    const sock = io();

    const eventHandlers = {
      connect: () => {
        console.log("connected");
        setSocket(sock);
      },
      disconnect: () => {
        console.log("disconnected");
        setSocket(undefined);
      },
      initState: (state: ClientState) => {
        console.log("initState", state);
        setServerState(state);
      },
      diffState: (diff: Operation[]) => {
        setServerState((prevState) =>
          produce(prevState, (draft: any) => {
            applyPatch(draft, diff);
          }),
        );
      },
      showMessage: (message: ServerMessage) => {
        console.log("showMessage:", message.type, message.text);
        if (message.type === "error") {
          toast.error(message.text);
        } else {
          toast.info(message.text);
        }
      },
      redirect: redirectToPath,
    };

    for (const [event, handler] of Object.entries(eventHandlers)) {
      sock.on(event, handler);
    }

    return () => {
      console.log("disconnecting...");
      for (const [event, handler] of Object.entries(eventHandlers)) {
        sock.off(event, handler);
      }
      sock.disconnect();
    };
  }, []);

  useEffect(() => {
    console.log("serverState:", serverState);
  }, [serverState]);

  if (socket === undefined || serverState === undefined) {
    return <LoadingIndicator />;
  }

  return (
    <SocketContext.Provider value={{ serverState, socket }}>
      {children}
    </SocketContext.Provider>
  );
}

export { useSocketContext, SocketHandler };
