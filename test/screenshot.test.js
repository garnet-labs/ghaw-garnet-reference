const test = require("node:test")
const assert = require("node:assert/strict")
const { readFile } = require("node:fs/promises")
const { join } = require("node:path")
const puppeteer = require("puppeteer")

function renderMarkdown(markdown) {
    return markdown.split(/\r?\n/).map((line) => {
        const heading = /^(#{1,3})\s+(.+)$/.exec(line)
        const text = (heading ? heading[2] : line)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
        const tag = heading ? `h${heading[1].length}` : "p"
        return text.trim() ? `<${tag}>${text}</${tag}>` : ""
    }).join("\n")
}

test("README renders an h1 in headless Chrome", async () => {
    const markdown = await readFile(join(__dirname, "..", "README.md"), "utf8")
    const browser = await puppeteer.launch({
        args: ["--proxy-server=http://127.0.0.1:9", "--disable-component-update"],
    })
    try {
        const page = await browser.newPage()
        await page.setContent(renderMarkdown(markdown))
        assert.notEqual(await page.$("h1"), null)
    } finally {
        await browser.close()
    }
})
