import { useCallback, useEffect, useState } from "react";
import { useStudy } from "./store";
import { getBlock } from "./flow";
import {
  invalidateBlockImages,
  paramsFor,
  prepareBlockImages,
  type StimulusSet,
} from "./stimuli";
import type { CorrectionParams } from "./correction";
import type { Block, BlockIndex, Group } from "./types";

// Uses the params saved when the block started, so a block always shows the same images.
export function blockParams(block: Block, index: BlockIndex): CorrectionParams {
  const answers = useStudy.getState().answers;
  const saved = answers[`block${index}`] as { params: CorrectionParams } | undefined;
  return saved?.params ?? paramsFor(block, answers);
}

type LoadState = { images: StimulusSet | null; error: boolean };

export function useBlockImages(index: BlockIndex) {
  const group = useStudy((s) => s.group) as Group;
  const block = getBlock(group, index);
  const [state, setState] = useState<LoadState>({ images: null, error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    prepareBlockImages(block, blockParams(block, index)).then(
      (set) => {
        if (!cancelled) setState({ images: set, error: false });
      },
      () => {
        if (!cancelled) setState({ images: null, error: true });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [block, index, attempt]);

  // For an <img> onError: the prepared image could not be shown.
  const fail = useCallback(() => setState({ images: null, error: true }), []);

  const retry = useCallback(() => {
    invalidateBlockImages(block);
    setState({ images: null, error: false });
    setAttempt((a) => a + 1);
  }, [block]);

  return { block, images: state.images, error: state.error, fail, retry };
}