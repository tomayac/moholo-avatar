/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

import { AVATARS, avatar, avatarId, params } from './config.js';

export const stage = document.querySelector('#stage');
export const avatarSelect = document.querySelector('#avatar');
export const personaInput = document.querySelector('#persona');
export const startButton = document.querySelector('#start');
const statusList = document.querySelector('#status');
const log = document.querySelector('#log');

const defaultPersona = (name) =>
  `You are ${name}, a friendly guide who explains how this demo works: ` +
  `a 3D avatar by Moholo, rendered live in the browser, with Chrome's ` +
  `built-in Prompt API as the brain and Kokoro as the voice, all on-device.`;

export const initControls = () => {
  // A URL can carry another avatar's default persona, for example one saved
  // before names were synced, so that one also gets rebuilt for this avatar.
  const persona = params.get('persona');
  const isDefault = Object.values(AVATARS).some(
    ({ name }) => persona === defaultPersona(name),
  );
  personaInput.value =
    persona && !isDefault ? persona : defaultPersona(avatar.name);

  for (const [id, { name }] of Object.entries(AVATARS)) {
    avatarSelect.append(new Option(name, id, false, id === avatarId));
  }

  // `embed.js` reads its configuration once, so a different avatar means a
  // fresh page load. An edited persona carries over with the new name; the
  // default one is rebuilt from scratch.
  avatarSelect.addEventListener('change', () => {
    const { name } = AVATARS[avatarSelect.value];
    const persona = personaInput.value.replace(
      new RegExp(`\\b${avatar.name}\\b`, 'g'),
      name,
    );
    params.set('avatar', avatarSelect.value);
    if (persona === defaultPersona(name)) params.delete('persona');
    else params.set('persona', persona);
    location.search = params;
  });
};

export const setStatus = (key, text) => {
  let item = statusList.querySelector(`[data-key="${key}"]`);
  if (!item) {
    item = document.createElement('li');
    item.dataset.key = key;
    statusList.append(item);
  }
  item.textContent = text;
};

export const addLog = (who, text) => {
  const item = document.createElement('li');
  item.className = who;
  item.textContent = text;
  log.append(item);
  log.scrollTop = log.scrollHeight;
  return item;
};
