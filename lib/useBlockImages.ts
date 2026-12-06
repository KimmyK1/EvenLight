import { useEffect, useState } from "react";
import { useStudy } from "./store";
import { getBlock } from "./flow";
import { paramsFor, prepareBlockImages, type StimulusSet } from "./stimuli";
import type { CorrectionParams } from "./correction";
import type { BlockIndex, Group } from "./types";

export function useBlockImages(index: BlockIndex) {
  const group = useStudy((s) => s.group) as Group;
  const block = getBlock(group, index);
  const [images, setImages] = useState<StimulusSet | null>(null);

  useEffect(() => {
    let cancelled = false;
    const answers = useStudy.getState().answers;
    const saved = answers[`block${index}`] as { params: CorrectionParams } | undefined;
    prepareBlockImages(block, saved?.params ?? paramsFor(block, answers)).then((set) => {
      if (!cancelled) setImages(set);
    });
    return () => {
      cancelled = true;
    };
  }, [block, index]);

  return { block, images };
}