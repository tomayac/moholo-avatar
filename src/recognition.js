/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { avatar } from './config.js';
import { speaking } from './moholo.js';
import { setStatus } from './ui.js';

// The Web Speech API listens to the mic and transcribes on-device when an
// English language pack is available, and on a server otherwise.
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const RECOGNITION_LANG = 'en-US';
const FATAL_ERRORS = [
  'not-allowed',
  'service-not-allowed',
  'language-not-supported',
  'phrases-not-supported',
  'network',
];
// Errors that only on-device recognition raises, so the server may still work.
const LOCAL_ERRORS = ['language-not-supported', 'phrases-not-supported'];

let recognizer = null;
let recognizing = false;

// The mic would otherwise pick up the avatar's own voice and answer it, so
// recognition pauses while the avatar talks.
export const syncListening = () => {
  if (!recognizer) return;
  const wanted = !speaking;
  if (wanted && !recognizing) {
    try {
      recognizer.start();
      recognizing = true;
    } catch {
      // Already starting.
    }
  } else if (!wanted && recognizing) {
    recognizer.abort();
  }
};

// Whether an on-device language pack is ready, installing it if needed.
const canProcessLocally = async () => {
  if (!SpeechRecognition.available) return false;
  const options = { langs: [RECOGNITION_LANG], processLocally: true };
  const availability = await SpeechRecognition.available(options);
  if (availability === 'unavailable') return false;
  if (availability === 'available') return true;
  setStatus('asr', 'Speech recognition: downloading the language pack…');
  return SpeechRecognition.install(options);
};

const useRecognizer = (local, onTranscript) => {
  recognizer = createRecognizer(local, onTranscript);
  setStatus(
    'asr',
    `Speech recognition: Web Speech API, ${local ? 'on-device' : 'server'}.`,
  );
  syncListening();
};

const createRecognizer = (local, onTranscript) => {
  const r = new SpeechRecognition();
  r.lang = RECOGNITION_LANG;
  r.continuous = true;
  r.interimResults = true;
  if (local) {
    r.processLocally = true;
    // Contextual biasing toward the words this demo is about.
    if ('SpeechRecognitionPhrase' in window) {
      r.phrases = ['Moholo', 'Kokoro', 'Prompt API', avatar.name].map(
        (phrase) => new SpeechRecognitionPhrase(phrase, 2),
      );
    }
  }
  r.addEventListener('result', (e) => {
    let final = '';
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const { transcript } = e.results[i][0];
      if (e.results[i].isFinal) final += transcript;
      else interim += transcript;
    }
    if (interim) setStatus('asr', `Hearing: ${interim}`);
    final = final.trim();
    if (final) {
      setStatus('asr', `Heard: ${final}`);
      onTranscript(final);
    }
  });
  r.addEventListener('error', (e) => {
    if (e.error === 'no-speech' || e.error === 'aborted') return;
    if (recognizer !== r || !FATAL_ERRORS.includes(e.error)) {
      setStatus('asr', `Speech recognition error: ${e.error}.`);
      return;
    }
    recognizer = null;
    recognizing = false;
    if (local && LOCAL_ERRORS.includes(e.error)) {
      useRecognizer(false, onTranscript);
      return;
    }
    setStatus('asr', `Speech recognition error: ${e.error}.`);
  });
  // Continuous recognition still ends after a while of silence, so it is
  // restarted whenever it is wanted.
  r.addEventListener('end', () => {
    if (recognizer !== r) return;
    recognizing = false;
    setTimeout(syncListening, 250);
  });
  return r;
};

// `onTranscript()` receives each final transcript.
export const startListening = async (onTranscript) => {
  if (!SpeechRecognition) {
    setStatus('asr', 'Speech recognition: not available in this browser.');
    return;
  }
  const local = await canProcessLocally().catch(() => false);
  useRecognizer(local, onTranscript);
};
