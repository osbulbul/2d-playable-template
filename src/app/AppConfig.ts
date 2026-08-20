import type { StoreUrls } from "../core/lifecycle/NetworkAdapter";

export interface AppConfig {
	readonly storeUrls: StoreUrls;
}

export const appConfig: AppConfig = {
	storeUrls: {
	    ios: "",
	    android: "",
	    fallback: "",
  	},
};
