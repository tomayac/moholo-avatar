/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { avatar } from './src/config.js';
import { respond } from './src/conversation.js';
import { loadMoholo, setSpeaking } from './src/moholo.js';
import { checkPromptAPI, createSession, session } from './src/prompt-api.js';
import { startListening, syncListening } from './src/recognition.js';
import {
  initControls,
  personaInput,
  setStatus,
  startButton,
} from './src/ui.js';
import { kokoro } from './src/kokoro.js';

initControls();

const Moholo = await loadMoholo();
Moholo.on('ready', () =>
  setStatus('moholo', `Moholo: ${avatar.name} is ready.`),
);
Moholo.on('error', (m) =>
  setStatus('moholo', `Moholo error: ${m.message || m.code}`),
);
Moholo.on('speaking', (m) => {
  setSpeaking(m.on);
  syncListening();
});
Moholo.on('state', (m) => setStatus('state', `Avatar state: ${m.state}.`));
setStatus('moholo', `Moholo: loading ${avatar.name}…`);

if (!(await checkPromptAPI())) startButton.disabled = true;

startButton.addEventListener('click', async () => {
  startButton.disabled = true;
  personaInput.disabled = true;
  try {
    // `create()` needs the user activation from this click when the model
    // still has to be downloaded.
    await Promise.all([createSession(personaInput.value), kokoro.load()]);
  } catch (err) {
    setStatus('lm', `Could not start: ${err.message}`);
    startButton.disabled = false;
    personaInput.disabled = false;
    return;
  }
  setStatus('lm', 'Prompt API: ready.');
  startButton.textContent = 'Talk, or type in the box under the avatar';
  startListening((text) =>
    respond([{ type: 'text', value: text }], `🎙️ ${text}`),
  );
});

Moholo.on('text', (m) => {
  if (!session) return;
  respond([{ type: 'text', value: m.text }], m.text);
});
