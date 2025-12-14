import { LevelScript } from '../types';
import { LEVEL_1 } from './level_1';
import { LEVEL_2 } from './level_2';
import { LEVEL_3 } from './level_3';
import { LEVEL_4 } from './level_4';
import { LEVEL_5 } from './level_5';
import { LEVEL_6 } from './level_6';
import { LEVEL_7 } from './level_7';
import { LEVEL_8 } from './level_8';

export const LEVEL_SCRIPTS: Record<number, LevelScript> = {
    1: LEVEL_1,
    2: LEVEL_2,
    3: LEVEL_3,
    4: LEVEL_4,
    5: LEVEL_5,
    6: LEVEL_6,
    7: LEVEL_7,
    8: LEVEL_8,
};
