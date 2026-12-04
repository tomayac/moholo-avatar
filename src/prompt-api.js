/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { setStatus } from './ui.js';

const SPOKEN_STYLE =
  'You are talking out loud through a 3D avatar, so answer in one to three ' +
  'short, natural spoken sentences. Never use Markdown, lists, emoji, or ' +
  'URLs.';

const OPTIONS = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
};

export let session = null;

export const checkPromptAPI = async () => {
  if (!('LanguageModel' in self)) {
    setStatus('lm', 'Prompt API: not available in this browser.');
    return null;
  }
  const availability = await LanguageModel.availability(OPTIONS);
  setStatus('lm', `Prompt API: ${availability}.`);
  return availability === 'unavailable' ? null : availability;
};

export const createSession = async (persona) => {
  session = await LanguageModel.create({
    ...OPTIONS,
    initialPrompts: [
      { role: 'system', content: `${persona}\n\n${SPOKEN_STYLE}` },
    ],
    monitor(m) {
      m.addEventListener('downloadprogress', (e) => {
        setStatus(
          'lm',
          `Prompt API: downloading model ${Math.round(e.loaded * 100)}%.`,
        );
      });
    },
  });
};
