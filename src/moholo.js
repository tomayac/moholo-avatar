/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { avatarId } from './config.js';
import { stage } from './ui.js';

// Whether the avatar is playing audio, as reported by its `speaking` event.
export let speaking = false;
export const setSpeaking = (on) => {
  speaking = on;
};

// `embed.js` finds its own tag via `document.currentScript` and inserts the
// iframe right after it, so the tag goes where the avatar should appear.
export const loadMoholo = () =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://moholo.ai/embed.js';
    Object.assign(script.dataset, {
      key: 'free',
      avatar: avatarId,
      llm: 'client',
      captions: '0',
      width: '100%',
      height: '560',
    });
    script.onload = () => resolve(window.Moholo);
    script.onerror = reject;
    stage.append(script);
  });
