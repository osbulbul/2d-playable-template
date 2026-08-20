export interface SoundDefinition {
  readonly id: string;
  readonly src: string;
  readonly volume?: number;
  readonly loop?: boolean;
}

export const audioManifest: readonly SoundDefinition[] = [];
