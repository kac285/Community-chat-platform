"use client";

import React, { useEffect, useState } from "react";
import "@livekit/components-styles";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { useUser } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";

interface MediaRoomProps {
  chatId: string;
  video: boolean;
  audio: boolean;
}

export function MediaRoom({ chatId, video, audio }: MediaRoomProps) {
  const { user } = useUser();
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!user) return;

    let name = user.firstName || user.lastName || user.username || "Guest";
    if (user.primaryEmailAddress?.emailAddress && name === "Guest") {
      name = user.primaryEmailAddress.emailAddress.split("@")[0];
    }

    (async () => {
      try {
        const response = await fetch(
          `/api/livekit?room=${chatId}&username=${name}`
        );
        console.log("LiveKit API Response:", response.status, response.statusText);
        if (!response.ok) {
           const text = await response.text();
           console.error("LiveKit API Error:", text);
           return;
        }
        const data = await response.json();
        setToken(data.token);
      } catch (error) {
        console.error("LiveKit Fetch Error:", error);
      }
    })();
  }, [user?.firstName, chatId]);

  if (token === "")
    return (
      <div className="flex flex-col flex-1 justify-center items-center">
        <Loader2 className="h-7 w-7 text-zinc-500 animate-spin my-4" />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Loading...
        </p>
      </div>
    );

  return (
    <LiveKitRoom
      video={video}
      audio={audio}
      token={token}
      connect={true}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      data-lk-theme="default"
    >
      <VideoConference />
    </LiveKitRoom>
  );
}