"use client";

import { Button } from "@/components/ui/button";

interface MetaItemProps {
  structure: string;
  onInsertStructure: (structure: string) => void;
}

export const MetaItem = ({ structure, onInsertStructure }: MetaItemProps) => {
  return (
    <Button variant="outline" onClick={() => onInsertStructure(structure)}>
      {structure}
    </Button>
  );
};
