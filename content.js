browser.runtime.onMessage.addListener((message) => {
    if (message.type === "M3U8_FOUND") {
        doSomething(message.url);
    }
});

function doSomething(url) {
    console.log("Running on actual webpage:", location.href);
    console.log("M3U8:", url);

    const cmd = `ffmpeg -i "${url}" -c copy -bsf:a aac_adtstoasc "movie.mp4"`

    const child = document.createElement("div");
    document.body.appendChild(child);

    child.style.position = "fixed";
    child.style.top = "10px";
    child.style.right = "10px";
    child.style.height = "400px";
    child.style.width = "300px";
    child.style.backgroundColor = "black";
    child.style.border = "1px white solid";
    child.style.zIndex = "999999";

    child.innerHTML = `<button onclick='navigator.clipboard.writeText(\`${cmd}\`)'>${cmd}</button>`;
}

