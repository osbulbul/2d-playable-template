/* TYPES */
export interface NetworkLifecycleHandlers {
  readonly pause: () => void;
  readonly resume: () => void;
}

export interface NetworkAdapter {
  init(handlers: NetworkLifecycleHandlers): void;
  ready(): void;
  start(): void;
  complete(): void;
  openStore(): void;
  destroy(): void;
}

export interface StoreUrls {
	readonly ios: string;
	readonly android: string;
	readonly fallback?: string;
}
