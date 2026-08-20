import type {NetworkAdapter, NetworkLifecycleHandlers, StoreUrls} from "./NetworkAdapter";

export class StandaloneAdapter implements NetworkAdapter {
	private readonly storeUrls: StoreUrls;

	constructor(storeUrl: StoreUrls) {
		this.storeUrls = storeUrl;
	}

	init(_handlers: NetworkLifecycleHandlers): void {
		// Standalone mode has no external lifecycle SDK.
	}

	ready(): void {
		console.log("Playable ready.");
	}

	start(): void {
		console.log("Playable started.");
	}

	complete(): void {
		console.log("Playable completed.");
	}

	openStore(): void {
		const storeUrl = this.getStoreUrl();

		if (!storeUrl) {
			console.warn("CTA ignored because no store URL is configured.");
			return;
		}

		window.open(storeUrl, "_blank", "noopener,noreferrer");
	}

	destroy(): void {
		// Standalone mode owns no external resources.
	}

	private getStoreUrl(): string {
		const userAgent = navigator.userAgent;
		const isAndroid = /Android/i.test(userAgent);

		const isIos = /iPhone|iPad|iPod/i.test(userAgent) ||(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

		if (isAndroid) return (this.storeUrls.android || this.storeUrls.fallback || this.storeUrls.ios);
		if (isIos) return (this.storeUrls.ios || this.storeUrls.fallback || this.storeUrls.android);

		return (this.storeUrls.fallback || this.storeUrls.android || this.storeUrls.ios);
  	}
}
