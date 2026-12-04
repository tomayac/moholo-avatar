/*
 * SPDX-FileCopyrightText: 2026 Thomas Steiner
 * SPDX-License-Identifier: Apache-2.0
 */

// The avatar list from https://moholo.ai/api/avatars (no CORS, so it is
// mirrored here), each paired with a Kokoro voice close to its Gemini voice.
export const AVATARS = {
  ana: { name: 'Ana', voice: 'af_heart' },
  selam: { name: 'Selam', voice: 'af_bella' },
  arjan: { name: 'Arjan', voice: 'am_michael' },
  mei: { name: 'Mei', voice: 'af_aoede' },
  karim: { name: 'Karim', voice: 'am_onyx' },
  lukas: { name: 'Lukas', voice: 'am_fenrir' },
  ingrid: { name: 'Ingrid', voice: 'bf_emma' },
  hana: { name: 'Hana', voice: 'af_kore' },
  arun: { name: 'Arun', voice: 'am_eric' },
  sofia: { name: 'Sofia', voice: 'af_nicole' },
  diego: { name: 'Diego', voice: 'am_liam' },
  valeria: { name: 'Valeria', voice: 'af_sarah' },
  nadia: { name: 'Nadia', voice: 'af_nova' },
};

export const params = new URLSearchParams(location.search);
export const avatarId = AVATARS[params.get('avatar')]
  ? params.get('avatar')
  : 'ana';
export const avatar = AVATARS[avatarId];
