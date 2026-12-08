import { CATEGORY_BUTTONS_MAPPING, COLUMNS_MAPPING } from "./constants";
import {hasActiveButton, mapCompanyToButton} from "./helpers";
import {CachedCategory, getCategoryWithCache} from "../be/getCategoryWithCache";

const INVOICE_SELECTOR = '[id^="fatura-item-"]:not([id^="fatura-item-arrow-"])';

let tableObserver: MutationObserver | null = null;

const selectCategories = () => {
    // Prevent the observer from reacting to changes made by this function.
    tableObserver?.disconnect();

    const invoices = document.querySelectorAll(INVOICE_SELECTOR);

    if (invoices.length > 0) {
        for (const item of invoices) {
            // Skip invoices that already have a category selected.
            if (hasActiveButton(item)) {
                continue;
            }

            const nif = item.children[0].children[1].firstChild
                ?.textContent?.trim().split(" ")[1]?.trim();

            const company = item.children[0].children[1].children[1]
                ?.textContent?.trim();

            console.log(nif, company);

            const categoryButtons = document.querySelector("#sector-grid-container").children[1].firstChild

            getCategoryWithCache(nif).then((category: CachedCategory) => {

                if(category !== undefined) {
                    // @ts-ignore
                    console.log("BUT", category, categoryButtons?.children[category].firstChild.title);
                    // @ts-ignore
                    categoryButtons?.children[category].firstChild.click()
                }
            })

            // Your existing category-selection logic goes here.
        }
    }

    // Resume observing the application for pagination/AJAX changes.
    const appRoot = document.querySelector('#app-root');

    if (appRoot) {
        tableObserver?.observe(appRoot, {
            childList: true,
            subtree: true,
        });
    }
};

// Observe the application, including invoices that haven't loaded yet.
const appRoot = document.querySelector('#app-root');

if (appRoot) {
    tableObserver = new MutationObserver(() => {
        selectCategories();
    });

    tableObserver.observe(appRoot, {
        childList: true,
        subtree: true,
    });
}

// Process invoices already present.
selectCategories();