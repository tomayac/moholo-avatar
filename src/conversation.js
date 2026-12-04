/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { TextSplitterStream } from 'kokoro-js';
import { kokoro } from './kokoro.js';
import { speaking } from './moholo.js';
import { session } from './prompt-api.js';
import { addLog } from './ui.js';

let turn = null;

// Markdown that slips through would be read out literally.
const speakable = (text) => text.replace(/[*_#`>~]|\[|\]\([^)]*\)/g, '');

// `close()` throws on a splitter that is already closed, which happens when
// an interruption arrives after the text finished streaming.
const closeSplitter = (t) => {
  if (t.closed) return;
  t.closed = true;
  t.splitter.close();
};

// A turn can be over on this side while the avatar still plays its buffered
// audio, so playback is stopped independently of `turn`.
const interrupt = () => {
  const active = turn !== null || speaking;
  if (turn) {
    turn.controller.abort();
    closeSplitter(turn);
    turn = null;
  }
  if (active) window.Moholo.stop();
};

export const respond = async (content, userLabel) => {
  interrupt();
  addLog('user', userLabel);
  const reply = addLog('avatar', '…');
  const current = {
    controller: new AbortController(),
    splitter: new TextSplitterStream(),
    closed: false,
  };
  turn = current;
  const isCurrent = () => turn === current;

  // Text goes from the Prompt API into the splitter as it streams; Kokoro
  // speaks each finished sentence meanwhile.
  const voicing = kokoro.voice(current.splitter, isCurrent);

  let text = '';
  try {
    const stream = session.promptStreaming([{ role: 'user', content }], {
      signal: current.controller.signal,
    });
    for await (let chunk of stream) {
      // The model sometimes runs sentences together ("one.Two"), which the
      // sentence splitter and the voice both trip over.
      chunk = (text.slice(-1) + chunk)
        .replace(/([.!?])(?=[A-Z])/g, '$1 ')
        .slice(text ? 1 : 0);
      text += chunk;
      reply.textContent = text;
      window.Moholo.caption(text);
      current.splitter.push(speakable(chunk));
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      reply.textContent = `Error: ${err.message}`;
      console.error(err);
    }
  } finally {
    closeSplitter(current);
  }
  await voicing;
  if (isCurrent()) turn = null;
};
