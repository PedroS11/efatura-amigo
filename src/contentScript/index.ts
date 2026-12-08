import {hasActiveButton} from "./helpers";
import {CachedCategory, getCategoryWithCache} from "../be/getCategoryWithCache";

const INVOICE_SELECTOR =
    '[id^="fatura-item-"]:not([id^="fatura-item-arrow-"])';

let tableObserver: MutationObserver | null = null;
let lastSelectedInvoiceId: string | null = null;

const getSelectedInvoice = (): Element | null => {
    const selectedArrow = document.querySelector(
        '[data-cy="fatura-item-arrow"].bg-blue-600'
    );

    return selectedArrow?.closest(INVOICE_SELECTOR) ?? null;
};

const selectCategories = () => {
    const item = getSelectedInvoice();
    const company2 = item.children[0].children[1].children[1]
        ?.textContent?.trim();
    console.log("RUN", item.id, company2, lastSelectedInvoiceId)

    if (!item) {
        lastSelectedInvoiceId = null;
        return;
    }

    // Avoid processing the same invoice multiple times.
    if (item.id === lastSelectedInvoiceId) {
        return;
    }

    lastSelectedInvoiceId = item.id;

    if (hasActiveButton(item)) {
        return;
    }

    const nif = item.children[0].children[1].firstChild
        ?.textContent?.trim().split(' ')[1]?.trim();

    const company = item.children[0].children[1].children[1]
        ?.textContent?.trim();

    if (!nif) {
        return;
    }

    console.log('Selected invoice:', item.id, nif, company);

    getCategoryWithCache(nif).then((category: CachedCategory) => {
        // Don't apply the category if another invoice was selected meanwhile.
        if (getSelectedInvoice()?.id !== item.id) {
            return;
        }

        if (category !== undefined) {
            const categoryButtons = document.querySelector(
                '#sector-grid-container'
            )?.children[1]?.firstChild;

            // @ts-ignore
            categoryButtons?.children[category]?.firstChild?.click();
        }
    });
};

// Start observing the application.
const appRoot = document.querySelector('#app-root');

if (appRoot) {
    tableObserver = new MutationObserver(() => {
        selectCategories();
    });

    tableObserver.observe(appRoot, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class'],
    });
}

// Process the initially selected invoice.
selectCategories();