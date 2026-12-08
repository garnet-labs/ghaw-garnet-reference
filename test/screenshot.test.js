const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs/promises")
const path = require("node:path")
const puppeteer = require("puppeteer")

function markdownToHtml(markdown) {
    return markdown
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line) => {
            const heading = /^(#{1,6})[ \t]+(.+)$/.exec(line)
            const tag = heading ? `h${heading[1].length}` : "p"
            const text = (heading ? heading[2] : line)
                .replaceAll("&", "&amp;")
                .replaceAll("<", "&lt;")
                .replaceAll(">", "&gt;")
            return `<${tag}>${text}</${tag}>`
        })
        .join("\n")
}

test("README renders with an <h1> in headless Chrome", async () => {
    const readme = await fs.readFile(path.join(__dirname, "..", "README.md"), "utf8")
    const browser = await puppeteer.launch({
        args: [
            "--no-sandbox",
            "--disable-background-networking",
            "--disable-component-update",
            "--disable-default-apps",
            "--disable-sync",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-domain-reliability",
            "--disable-client-side-phishing-detection",
            "--disable-features=OptimizationHints,MediaRouter,DialMediaRouteProvider,Translate,AutofillServerCommunication,CertificateTransparencyComponentUpdater",
            "--metrics-recording-only",
            "--proxy-server=http://127.0.0.1:9",
        ],
    })
    try {
        const page = await browser.newPage()
        await page.setContent(`<!doctype html>${markdownToHtml(readme)}`)
        assert.ok(await page.$eval("body", (body) => body.querySelector("h1") !== null))
    } finally {
        await browser.close()
    }
})
