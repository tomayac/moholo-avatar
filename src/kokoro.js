/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { env } from '@huggingface/transformers';
import { KokoroTTS } from 'kokoro-js';
import { avatar } from './config.js';
import { setStatus } from './ui.js';

// The `env` that kokoro-js exports only forwards `wasmPaths`, so the flag is
// set on the one from Transformers.js, which kokoro-js loads its model with.
// Other origins that use the same Kokoro weights then share one stored copy.
env.experimental_useCrossOriginStorage = true;

let tts = null;

const load = async () => {
  const webgpu = 'gpu' in navigator && (await navigator.gpu.requestAdapter());
  const device = webgpu ? 'webgpu' : 'wasm';
  const progress = {};
  tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
    dtype: webgpu ? 'fp32' : 'q8',
    device,
    progress_callback: (e) => {
      if (e.status !== 'progress' || !e.total) return;
      progress[e.file] = [e.loaded, e.total];
      const [loaded, total] = Object.values(progress).reduce(
        ([l, t], [a, b]) => [l + a, t + b],
        [0, 0],
      );
      setStatus(
        'tts',
        `Kokoro: downloading ${Math.round((loaded / total) * 100)}%.`,
      );
    },
  });
  setStatus('tts', `Kokoro: ready (${device}, voice ${avatar.voice}).`);
};

export const kokoro = {
  load,
  async voice(splitter, isCurrent) {
    for await (const { audio } of tts.stream(splitter, {
      voice: avatar.voice,
    })) {
      if (!isCurrent()) return;
      window.Moholo.speak(audio.audio, audio.sampling_rate);
    }
    if (isCurrent()) window.Moholo.end();
  },
};
