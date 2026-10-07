import {CATEGORY_BUTTONS_MAPPING} from "../contentScript/constants";
import {getCategory} from "./index";
import pLimit from "p-limit";

export type CachedCategory =CATEGORY_BUTTONS_MAPPING | undefined;

const limit = pLimit(3); // at most 3 requests in flight

const cache = new Map<string, Promise<CachedCategory>>();

export const getCategoryWithCache = (nif: string): Promise<CachedCategory> => {
    const cached = cache.get(nif);
    if (cached) return cached;

    const request = limit(() => getCategory(nif))
        .then((category): CachedCategory => (category))
        .catch((e: unknown): CachedCategory => {
            if (cache.get(nif) === request) cache.delete(nif);
            console.error("Error getting category", nif, e);
            return undefined
        });

    cache.set(nif, request);
    return request;
};