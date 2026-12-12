const api = typeof browser !== "undefined" ? browser : chrome;

const MAX_URLS = 100;

async function notifyCurrentTab(url) {
    const tabs = await browser.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tabs.length) return;

    try {
        await browser.tabs.sendMessage(tabs[0].id, {
            type: "M3U8_FOUND",
            url: url
        });
    } catch (error) {
        console.log("Couldn't contact tab:", error);
    }
}


function isMatchingUrl(url) {
    try {
        const u = new URL(url);

        const hostname = u.hostname.toLowerCase();

        // Match any subdomain of cloudwindow-route.com
        const correctHost =
            hostname.endsWith(".cloudwindow-route.com") ||
            hostname.endsWith(".latencywriter-uplink.com");

        // master.m3u8 must occur in the URL path
        const correctPath =
            u.pathname.toLowerCase().includes("master.m3u8");

        return correctHost && correctPath;
    } catch (e) {
        console.error("URL parsing failed:", e);
        return false;
    }
}

async function saveUrl(url) {
    const data = await api.storage.local.get({
        detectedUrls: []
    });

    let urls = data.detectedUrls;

    // Put newest first
    urls = urls.filter(x => x !== url);
    urls.unshift(url);

    // Keep last 100
    urls = urls.slice(0, MAX_URLS);

    await api.storage.local.set({
        detectedUrls: urls
    });

    console.log("SAVED:", url);
}

function onRequest(details) {
    console.log("REQUEST:", details.method, details.url);

    if (details.method === "GET" && isMatchingUrl(details.url)) {
        console.log("MATCHED MASTER M3U8:", details.url);
        saveUrl(details.url);
        (async()=>{await notifyCurrentTab(details.url)})()
    }
}

api.webRequest.onBeforeRequest.addListener(
    onRequest,
    {
        urls: [
            "*://*.cloudwindow-route.com/*",
            "*://*.latencywriter-uplink.com/*"
        ],
        types: [
            "main_frame",
            "sub_frame",
            "xmlhttprequest",
            "media",
            "other"
        ]
    }
);
