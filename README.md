# Gas Monitor CLI

Monitor Base Mainnet gas price and get alerts when below a threshold.

## Features

- Polls Base Mainnet base fee via RPC using viem
- Configurable threshold (in gwei) and polling interval
- Optional webhook notification on alert
- Colorized console output
- Graceful shutdown on SIGINT/SIGTERM
- No Foundry/cast dependency

## Install

```bash
npm install -g /path/to/gas-monitor
# or
npm link /path/to/gas-monitor
```

## Usage

Set your Base RPC endpoint:

```bash
export BASE_RPC_URL="https://mainnet.base.org"
```

Run:

```bash
gas-monitor -t 0.1 -i 5
```

Options:
- `-t <gwei>`: Gas threshold (default: 0.1)
- `-i <seconds>`: Polling interval (default: 5)
- `-w <webhook_url>`: POST alert to URL when gas below threshold
- `-h`: Show help

## Example

```bash
# Alert when Base gas <= 0.05 gwei, poll every 10 seconds
gas-monitor -t 0.05 -i 10 -w https://my.webhook/url
```

## Development

```bash
npm install
npm test
npm start
```

## Notes

- Requires Node.js >= 18
- RPC must support `eth_getBlockByNumber` with `baseFeePerGas`
- For Mainnet, consider using a reliable provider (Alchemy, Infura, QuickNode) or your own node

## License

MIT
