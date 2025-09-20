"use client";

import { LYRICS_STRUCTURE } from "@/constants/global";
import { MetaItem } from "./metaItem";

interface MetaListProps {
  onInsertStructure: (structure: string) => void;
}

export const MetaList = ({ onInsertStructure }: MetaListProps) => {
  const structures = [
    LYRICS_STRUCTURE.VERSE1,
    LYRICS_STRUCTURE.VERSE2,
    LYRICS_STRUCTURE.CHORUS,
    LYRICS_STRUCTURE.BRIDGE,
    LYRICS_STRUCTURE.OUTRO,
  ];

  return (
    <div className="flex-center gap-2 mt-4">
      {structures.map((structure) => (
        <MetaItem
          key={structure}
          structure={structure}
          onInsertStructure={onInsertStructure}
        />
      ))}
    </div>
  );
};
