// Ikon UI = Font Awesome Free (CC BY 4.0), SVG per-ikon lewat named import (D-020 b, c): tanpa runtime/font.
// Ikon topik skill ada di registri per mapel (`content/<mapel>/icons.ts`), bukan di sini.
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons/faArrowLeft';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight';
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck';
import { faCircleQuestion } from '@fortawesome/free-solid-svg-icons/faCircleQuestion';
import { faCompass } from '@fortawesome/free-solid-svg-icons/faCompass';
import { faEye } from '@fortawesome/free-solid-svg-icons/faEye';
import { faFire } from '@fortawesome/free-solid-svg-icons/faFire';
import { faGear } from '@fortawesome/free-solid-svg-icons/faGear';
import { faHouse } from '@fortawesome/free-solid-svg-icons/faHouse';
import { faLightbulb } from '@fortawesome/free-solid-svg-icons/faLightbulb';
import { faLock } from '@fortawesome/free-solid-svg-icons/faLock';
import { faPause } from '@fortawesome/free-solid-svg-icons/faPause';
import { faPlay } from '@fortawesome/free-solid-svg-icons/faPlay';
import { faRotate } from '@fortawesome/free-solid-svg-icons/faRotate';
import { faStar } from '@fortawesome/free-solid-svg-icons/faStar';
import { faStopwatch } from '@fortawesome/free-solid-svg-icons/faStopwatch';
import { faVolumeHigh } from '@fortawesome/free-solid-svg-icons/faVolumeHigh';
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';

export const iconDefs = {
  lock: faLock,
  speaker: faVolumeHigh,
  star: faStar,
  flame: faFire,
  play: faPlay,
  check: faCheck,
  cross: faXmark,
  'arrow-left': faArrowLeft,
  'arrow-right': faArrowRight,
  home: faHouse,
  settings: faGear,
  explore: faCompass,
  refresh: faRotate,
  pause: faPause,
  timer: faStopwatch,
  show: faEye,
  hint: faLightbulb,
  think: faCircleQuestion,
} as const;

export type IconName = keyof typeof iconDefs;
