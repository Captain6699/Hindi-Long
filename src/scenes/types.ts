import type {PoseKey, Expr} from '../components/Character';
import type {PropSpec} from '../components/Props';
import type {Loc, Mode} from '../components/Background';
import type {GradeName, FxName, EmoteKind, CaptionSpec} from '../components/Overlays';
export type CharSpec = {who: string; x: number; y?: number; s?: number; flip?: boolean; pose?: PoseKey; expr?: Expr | Array<[number, Expr]>; walk?: [number, number]; run?: boolean; sit?: boolean; sil?: boolean; blur?: number; tilt?: number};
export type Shot = {
  a: number; b: number; loc: Loc; mode?: Mode; g: GradeName;
  z?: [number, number]; px?: [number, number]; py?: [number, number]; bgblur?: number;
  chars?: CharSpec[]; props?: PropSpec[]; fx?: FxName[];
  tr?: 'cut' | 'fade' | 'dip' | 'whip'; shake?: number[]; cap?: CaptionSpec[]; time?: {t: string; a: number; b: number};
  em?: Array<{k: EmoteKind; who: number; at: number; dur?: number; dx?: number; dy?: number}>;
  ch?: {n: string; t: string}; ui?: {k: 'subscribe' | 'share'; a: number; b: number}; bloom?: boolean; fadeOut?: number; nob?: boolean;
};
