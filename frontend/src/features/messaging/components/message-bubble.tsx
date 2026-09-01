import { motion } from "motion/react";
import { AlertCircle, Check, CheckCheck, Clock, ImageIcon, MapPin, RefreshCw } from "@/components/icons";
import { cn } from "@/lib/utils";
import { timeLabel } from "../format";
import type { MessageViewModel } from "../types";

function Location({ message }: { message: MessageViewModel }) {
  const c = message.attachment?.coordinates;
  const valid = Array.isArray(c) && c.length === 2 && typeof c[0] === "number" && typeof c[1] === "number";
  const body = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky text-xl text-ink">
        <MapPin weight="fill" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">
          {message.attachment?.address || message.content || "Shared location"}
        </span>
        {valid && <span className="block text-sm underline underline-offset-4">Open in Google Maps</span>}
      </span>
    </>
  );
  // Stored as [longitude, latitude]; Maps wants latitude first.
  return valid ? (
    <a
      href={`https://maps.google.com/?q=${c[1]},${c[0]}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl py-0.5"
    >
      {body}
    </a>
  ) : (
    <div className="flex items-center gap-3">{body}</div>
  );
}

function Photo({ message }: { message: MessageViewModel }) {
  const url = message.attachment?.url;
  const caption = message.content !== "Sent an image" ? message.content : "";
  return (
    <div className="space-y-1.5">
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open photo full size" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={caption || "Shared photo"}
            className="max-h-72 w-full max-w-xs rounded-xl bg-muted object-cover"
          />
        </a>
      ) : (
        <p className="flex items-center gap-2">
          <ImageIcon className="text-lg" />
          Photo cannot be shown
        </p>
      )}
      {caption && <p className="whitespace-pre-wrap break-words">{caption}</p>}
    </div>
  );
}

function Receipt({ status }: { status: MessageViewModel["deliveryStatus"] }) {
  if (status === "SENDING") return <Clock role="img" aria-label="Sending" />;
  if (status === "READ")
    return (
      <span className="flex items-center gap-1 font-semibold">
        <CheckCheck aria-hidden className="text-[15px] text-success" />
        Read
      </span>
    );
  return <Check role="img" aria-label="Sent" />;
}

export function MessageBubble({
  message,
  mine,
  endsGroup,
  onRetry,
}: {
  message: MessageViewModel;
  mine: boolean;
  /** Last of a run from one person: carries the time and receipt. */
  endsGroup: boolean;
  onRetry: (message: MessageViewModel) => void;
}) {
  const failed = message.deliveryStatus === "FAILED";

  return (
    <motion.li
      // Only a message being sent right now slides in; history is just there.
      initial={message.deliveryStatus === "SENDING" ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex flex-col", mine ? "items-end" : "items-start", endsGroup ? "mb-3" : "mb-1")}
    >
      <span className="sr-only">{mine ? "You said" : `${message.sender?.displayName ?? "They"} said`}</span>
      <div
        className={cn(
          "max-w-[84%] rounded-[20px] px-4 py-2.5 sm:max-w-[70%]",
          mine ? "bg-primary text-primary-foreground" : "bg-card",
          endsGroup && (mine ? "rounded-br-[6px]" : "rounded-bl-[6px]"),
          failed && "opacity-70"
        )}
      >
        {message.type === "IMAGE" ? (
          <Photo message={message} />
        ) : message.type === "LOCATION" ? (
          <Location message={message} />
        ) : (
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{message.content}</p>
        )}
      </div>

      {failed ? (
        <button
          type="button"
          onClick={() => onRetry(message)}
          className="mt-1 flex min-h-touch items-center gap-1.5 text-sm font-semibold text-destructive"
        >
          <AlertCircle />
          Not sent. Tap to retry
          <RefreshCw />
        </button>
      ) : (
        endsGroup && (
          <p className="mt-1 flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
            <time dateTime={message.createdAt}>{timeLabel(message.createdAt)}</time>
            {mine && <Receipt status={message.deliveryStatus} />}
          </p>
        )
      )}
    </motion.li>
  );
}
