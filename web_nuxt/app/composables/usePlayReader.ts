import type { ReaderSong, ReadPlay } from '~/utils/play-reader';
import type { ReaderMessage } from '~/workers/ocr.worker';

/** Reads plays from a picture. The worker and its models load with the first picture. */
export function usePlayReader() {
  const step = ref('');
  const done = ref(0);
  let worker: Worker | null = null;
  let giveUp: (() => void) | null = null;

  function stop() {
    worker?.terminate();
    worker = null;
    giveUp?.();
    giveUp = null;
    step.value = '';
  }

  /** The plays in the picture, or null when it was stopped. */
  function read(file: Blob, songs: ReaderSong[]): Promise<ReadPlay[] | null> {
    if (giveUp) stop();
    step.value = 'Getting the reader ready';
    done.value = 0;
    worker ??= new Worker(new URL('../workers/ocr.worker.ts', import.meta.url), { type: 'module' });
    const current = worker;
    return new Promise<ReadPlay[] | null>((resolve, reject) => {
      giveUp = () => resolve(null);
      const end = () => {
        giveUp = null;
        step.value = '';
      };
      current.onmessage = ({ data }: MessageEvent<ReaderMessage>) => {
        if ('step' in data) {
          step.value = data.step;
          done.value = data.done;
          return;
        }
        end();
        if ('plays' in data) resolve(data.plays);
        else reject(new Error('The picture could not be read.'));
      };
      current.onerror = () => {
        end();
        worker = null;
        reject(new Error('The reader could not start.'));
      };
      // Plain copies: a worker cannot be sent Vue's proxies.
      current.postMessage({ file, songs: songs.map(({ slug, title, artist, charts }) => ({ slug, title, artist, charts: charts.map(({ difficulty, level, constant }) => ({ difficulty, level, constant })) })) });
    });
  }

  onBeforeUnmount(stop);
  return { step, done, read, stop };
}
