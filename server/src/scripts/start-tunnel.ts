import "dotenv/config";
import { spawn } from "node:child_process";
import { randomBytes, createHmac } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const WORKER_NAME = process.env.CLOUDFLARE_WORKER_NAME;

const PROXY_SECRET = process.env.WORKER_PROXY_SECRET;

const MAX_ATTEMPTS = 120;
const RETRY_DELAY = 5000;

if (!PROXY_SECRET || !/^[a-f0-9]{64}$/.test(PROXY_SECRET)) {
    throw new Error("Invalid proxy secret");
}

if (!ACCOUNT_ID || !API_TOKEN || !WORKER_NAME) {
    throw new Error("Missing Cloudflare configuration");
}

async function waitForTunnel(tunnelUrl: string) {
    const secret = PROXY_SECRET!;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        console.log(`Checking tunnel: ${attempt}/${MAX_ATTEMPTS}`);

        try {
            const nonce = randomBytes(32).toString("hex");

            const response = await fetch(
                `${tunnelUrl}/internal/verify?nonce=${nonce}`,
                {
                    signal: AbortSignal.timeout(5000),
                    redirect: "error"
                }
            );

            if (response.ok) {
                const data = await response.json();

                const expectedSignature = createHmac(
                    "sha256",
                    secret
                )
                    .update(nonce)
                    .digest("hex");

                if (data.signature === expectedSignature) {
                    console.log("Tunnel verified successfully");
                    return;
                }
            }
        } catch {
            console.log("Tunnel is not reachable yet");
        }

        if (attempt < MAX_ATTEMPTS) {
            await delay(RETRY_DELAY);
        }
    }

    throw new Error("Tunnel verification timeout");
}

async function updateWorker(tunnelUrl: string) {
    const apiUrl =
        `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/workers/scripts/${WORKER_NAME}/settings`;

    const settings = {
        bindings: [
            {
                type: "plain_text",
                name: "TUNNEL_URL",
                text: tunnelUrl
            },
            {
                type: "inherit",
                name: "WORKER_PROXY_SECRET"
            }
        ]
    };

    const formData = new FormData();

    formData.append("settings", JSON.stringify(settings));

    const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${API_TOKEN}`
        },
        body: formData,
        signal: AbortSignal.timeout(15000)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(
            `Cloudflare API error: ${response.status}`
        );
    }

    console.log("Worker configuration updated successfully");
}

const tunnel = spawn(
    "cloudflared",
    ["tunnel", "--url", "http://127.0.0.1:5001"],
    {
        stdio: ["ignore", "pipe", "pipe"]
    }
);

let output = "";
let updating = false;

function handleOutput(chunk: Buffer) {
    const text = chunk.toString();

    process.stdout.write(text);

    if (updating) return;

    output = (output + text).slice(-16000);

    const match = output.match(
        /https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/
    );

    if (!match) return;

    updating = true;

    const tunnelUrl = match[0];

    console.log(`Tunnel URL detected: ${tunnelUrl}`);

    waitForTunnel(tunnelUrl)
    .then(() => updateWorker(tunnelUrl))
    .catch((error: Error) => {
        console.error(error.message);
        process.exitCode = 1;
        tunnel.kill();
    });
}

tunnel.stdout.on("data", handleOutput);
tunnel.stderr.on("data", handleOutput);

tunnel.on("error", (error) => {
    console.error(error.message);
    process.exitCode = 1;
});

tunnel.on("close", (code) => {
    console.log(`Tunnel stopped: ${code}`);
    process.exitCode = code ?? 1;
});

process.on("SIGINT", () => {
    tunnel.kill();
});