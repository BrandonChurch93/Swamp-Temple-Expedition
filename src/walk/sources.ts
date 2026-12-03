// What the walk's table is made from: the checked config, the two world files and the sound list.
// The loader of src/core checks the config; this file only names the parts the table reads.
import type { ShowcaseConfig } from '../core/config.ts';

export interface LayoutObstacle { name: string; start_point: number[]; start_unit: string; faces?: number[] }
export interface LayoutSolid { name: string; kind: string; moves: boolean; centre: number[]; note?: string }
export interface LayoutArea { id: string; name: string; unit: string; obstacles: LayoutObstacle[]; solids: LayoutSolid[]; path: { p: number[] }[] }
export interface WorldLayout { areas: LayoutArea[] }
export interface InventoryMechanism { name: string; areas: string[] }
/** A cue of the sound list (elevenlabs.list.file). */
export interface SoundCue { id: string; name: string; description: string; priority: string; type: string }
export interface InventoryCreature { name: string }
export interface WorldInventory { areas: { id: string; name: string }[]; mechanisms: InventoryMechanism[]; creatures: InventoryCreature[] }

export interface MessageItem { thing: string; take?: string; dropped: string; leftBehind?: string; returnsTo: string }
export interface HandsItem { name: string; hand: string; ridesAt: string; mustCarry: boolean }
export interface DangerCause { what: string; unit: string; cue: string }
export interface BigCreature { name: string; unit: string; area: string; does: string[]; hitsToFall: string }
export interface SmallCreature { name: string; area: string; does: string }

/** The config as the table reads it. */
export type WalkConfig = ShowcaseConfig & {
  danger: { flashSeconds: number; returnCue: string; causes: DangerCause[] };
  walk: { eyeHeightM: number; bodyWidthM: number; walkSpeedMps: number; wadeSpeedMps: number; runSpeedMps: number };
  clock: { tickHz: number };
  seed: number;
  hands: { items: Record<string, HandsItem> };
  messages: {
    items: MessageItem[]; neededLater: MessageItem[]; neededLaterNote: string; wayForward: string;
    dropSeconds: number; dropFarM: number; returnSeconds: number; readDistanceM: number;
  };
  creatures: Record<string, BigCreature | SmallCreature[] | string> & { small: SmallCreature[] };
  elevenlabs: { list: { file: string } };
};

export interface WalkSources {
  config: WalkConfig;
  layout: WorldLayout;
  inventory: WorldInventory;
  /** The cues of the sound list, in its order. */
  cues: SoundCue[];
}
