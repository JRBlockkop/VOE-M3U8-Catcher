const api = typeof browser !== "undefined" ? browser : chrome;

const urlsContainer = document.getElementById("urls");
const status = document.getElementById("status");
const clearButton = document.getElementById("clear");

async function getUrls() {
    const data = await api.storage.local.get({
        detectedUrls: []
    });

    return data.detectedUrls;
}

function createUrlElement(url) {
    const item = document.createElement("div");
    item.className = "url-item";

    const text = document.createElement("div");
    text.className = "url-text";
    text.textContent = url;

    const copyButton = document.createElement("button");
    copyButton.className = "copy";
    copyButton.textContent = "Copy";

    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(url);

            copyButton.textContent = "Copied!";

            setTimeout(() => {
                copyButton.textContent = "Copy";
            }, 1000);
        } catch (error) {
            // Fallback for browsers where clipboard API is unavailable
            const textarea = document.createElement("textarea");
            textarea.value = url;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            textarea.remove();

            copyButton.textContent = "Copied!";

            setTimeout(() => {
                copyButton.textContent = "Copy";
            }, 1000);
        }
    });

    item.appendChild(text);
    item.appendChild(copyButton);

    return item;
}

async function render() {
    const urls = await getUrls();

    urlsContainer.innerHTML = "";

    if (urls.length === 0) {
        status.textContent =
            "No matching master.m3u8 requests detected yet.";
        return;
    }

    status.textContent =
        `${urls.length} matching request${urls.length === 1 ? "" : "s"} detected.`;

    for (const url of urls) {
        urlsContainer.appendChild(createUrlElement(url));
    }
}

clearButton.addEventListener("click", async () => {
    await api.storage.local.set({
        detectedUrls: []
    });

    render();
});

render();
