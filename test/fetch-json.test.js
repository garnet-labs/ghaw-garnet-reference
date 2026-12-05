const test = require("node:test")
const assert = require("node:assert/strict")
const http = require("node:http")

async function fetchJson(url) {
    const res = await fetch(url)
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`)
    }
    return res.json()
}

test("fetchJson retrieves JSON payload", async (t) => {
    const server = http.createServer((req, res) => {
        res.writeHead(200, { "content-type": "application/json" })
        res.end(JSON.stringify({ url: `http://${req.headers.host}${req.url}` }))
    })
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
    t.after(() => new Promise((resolve) => server.close(resolve)))

    const { port } = server.address()
    const target = `http://127.0.0.1:${port}/get`
    const data = await fetchJson(target)
    assert.equal(data.url, target)
})
