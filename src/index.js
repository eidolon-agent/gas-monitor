#!/usr/bin/env node

/**
 * Gas Price Monitor CLI
 * Polls Base Mainnet gas price and alerts when below threshold.
 * Uses viem for RPC calls; no Foundry dependency.
 */

const { createPublicClient, http, formatEther } = require('viem');
const { base } = require('viem/chains');
const chalk = require('chalk');

// Parse arguments
const args = process.argv.slice(2);
const options = {
  threshold: 0.1, // gwei
  interval: 5, // seconds
  webhook: '',
  rpcUrl: process.env.BASE_RPC_URL
};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '-t' && args[i + 1]) options.threshold = parseFloat(args[++i]);
  else if (arg === '-i' && args[i + 1]) options.interval = parseInt(args[++i], 10);
  else if (arg === '-w' && args[i + 1]) options.webhook = args[++i];
  else if (arg === '-h' || arg === '--help') {
    console.log(`Usage: gas-monitor [-t threshold_gwei] [-i interval_seconds] [-w webhook_url]
  -t: Gas price threshold in gwei (default: ${options.threshold})
  -i: Polling interval in seconds (default: ${options.interval})
  -w: Webhook URL to POST alert when gas below threshold (optional)
  -h: Show this help
Example: gas-monitor -t 0.1 -i 10`);
    process.exit(0);
  }
}

if (!options.rpcUrl) {
  console.error(chalk.red('Error: BASE_RPC_URL environment variable is required.'));
  process.exit(1);
}

// Create viem client
const client = createPublicClient({
  chain: base,
  transport: http(options.rpcUrl)
});

let running = true;
function stop() {
  running = false;
  console.log(chalk.yellow('Stopping gas monitor...'));
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

async function poll() {
  try {
    // Get base fee from the latest block
    const block = await client.getBlock({ blockTag: 'latest' });
    const baseFeeWei = block.baseFeePerGas;
    const baseFeeGwei = Number(formatEther(baseFeeWei)) * 1e9;

    const timestamp = new Date().toISOString().replace('T', ' ').replace('Z', ' UTC');
    if (baseFeeGwei <= options.threshold) {
      const msg = `[ALERT] ${timestamp} Base gas: ${baseFeeGwei.toFixed(6)} gwei <= ${options.threshold} gwei`;
      console.error(chalk.red(msg));
      if (options.webhook) {
        try {
          require('https').get(options.webhook); // simple GET; could use POST JSON if needed
        } catch (e) {
          // ignore webhook errors
        }
      }
    } else {
      console.log(chalk.green(`[INFO] ${timestamp} Base gas: ${baseFeeGwei.toFixed(6)} gwei`));
    }
  } catch (err) {
    console.error(chalk.red(`Error fetching gas price: ${err.message}`));
  }
}

console.log(chalk.cyan(`Starting gas monitor. Polling every ${options.interval}s. Alert if base-fee <= ${options.threshold} gwei.`));
console.log(chalk.gray('Press Ctrl+C to stop.'));

async function loop() {
  if (!running) return;
  await poll();
  setTimeout(loop, options.interval * 1000);
}

loop().catch(console.error);
