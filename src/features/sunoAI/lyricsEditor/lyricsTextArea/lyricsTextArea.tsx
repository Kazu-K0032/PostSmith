"use client";

import { useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { MetaList } from "./metaList";
import { insertStructure } from "../utils/insertData";
import { config } from "@/constants/config";

const LyricsTextArea = ({
  lyrics,
  setLyrics,
  isLyrics = false,
}: {
  lyrics: string;
  setLyrics: (value: string) => void;
  isLyrics?: boolean;
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const placeholder = isLyrics
    ? config.placeholder.LYRICS_INPUT
    : config.placeholder.SCENE_INPUT;

  return (
    <>
      <Textarea
        ref={textareaRef}
        value={lyrics}
        onChange={(e) => setLyrics(e.target.value)}
        placeholder={placeholder}
        className="min-h-[120px]"
      />
      {isLyrics && (
        <MetaList
          onInsertStructure={(structure) =>
            insertStructure(
              structure,
              textareaRef as React.RefObject<HTMLTextAreaElement>,
              setLyrics,
            )
          }
        />
      )}
    </>
  );
};

export default LyricsTextArea;
