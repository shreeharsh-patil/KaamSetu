"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ImageIcon, Loader2, MapPin, Send, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { Outgoing } from "../use-chat";
import { IMAGE_ACCEPT, useImageAttachment } from "../use-image-attachment";
import { QuickReplies } from "./quick-replies";

export function Composer({
  role,
  disabled,
  send,
}: {
  role?: string;
  disabled: boolean;
  send: (message: Outgoing) => void;
}) {
  const [text, setText] = useState("");
  const [locating, setLocating] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const image = useImageAttachment(send);
  const uploading = image.progress !== null;

  // Grow with the message, up to about five lines.
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, 140)}px`;
  }, [text]);

  const submit = () => {
    const content = text.trim();
    if (!content || disabled) return;
    send({ type: "TEXT", content });
    setText("");
    field.current?.focus();
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      image.setError("This browser cannot share your location.");
      return;
    }
    setLocating(true);
    image.setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        send({
          type: "LOCATION",
          content: "Shared current location",
          attachment: { coordinates: [coords.longitude, coords.latitude] },
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
        image.setError("Your location is blocked. Allow it in your browser settings, then try again.");
      },
      { timeout: 10_000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-5">
      {image.error && (
        <div role="alert" className="mb-2 flex items-start gap-2 rounded-2xl bg-rani px-4 py-2.5 text-sm text-white">
          <p className="flex-1">{image.error}</p>
          <button type="button" aria-label="Dismiss" className="-m-2 p-2" onClick={() => image.setError(null)}>
            <X />
          </button>
        </div>
      )}

      {image.preview ? (
        <div className="flex items-center gap-3 rounded-3xl bg-card p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.preview} alt="Photo about to be sent" className="h-20 w-20 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{image.file?.name}</p>
            {uploading ? (
              <div
                role="progressbar"
                aria-valuenow={image.progress ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Uploading photo"
                className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10"
              >
                <div
                  className="h-full origin-left bg-primary transition-transform"
                  style={{ transform: `scaleX(${(image.progress ?? 0) / 100})` }}
                />
              </div>
            ) : (
              <button type="button" onClick={image.clear} className="h-10 text-sm font-semibold underline underline-offset-4">
                Remove
              </button>
            )}
          </div>
          <Button variant="accent" onClick={image.upload} isLoading={uploading} disabled={disabled}>
            Send
          </Button>
        </div>
      ) : (
        <>
          {!text && <QuickReplies role={role} onPick={(reply) => { setText(reply); field.current?.focus(); }} />}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex items-end gap-2"
          >
            <input
              ref={picker}
              type="file"
              accept={IMAGE_ACCEPT}
              className="hidden"
              aria-label="Choose a photo"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) image.pick(file);
                e.target.value = "";
              }}
            />
            <div className="flex min-w-0 flex-1 items-end rounded-[26px] border-2 border-input bg-card pl-1 focus-within:border-primary">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-xl"
                aria-label="Send a photo"
                disabled={disabled}
                onClick={() => picker.current?.click()}
              >
                <ImageIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-xl"
                aria-label="Share my location"
                disabled={disabled || locating}
                onClick={shareLocation}
              >
                {locating ? <Loader2 className="animate-spin" /> : <MapPin />}
              </Button>
              <textarea
                ref={field}
                rows={1}
                value={text}
                maxLength={2000}
                aria-label="Message"
                placeholder="Message"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit();
                  }
                }}
                className="min-h-[44px] w-full min-w-0 resize-none bg-transparent py-2.5 pr-4 text-base leading-6 outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.9 }}
              disabled={!text.trim() || disabled}
              aria-label="Send message"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marigold text-xl text-ink transition-opacity disabled:opacity-40"
            >
              <Send weight="fill" />
            </motion.button>
          </form>
        </>
      )}
    </div>
  );
}
