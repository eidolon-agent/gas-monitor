#!/usr/bin/env bash
# gas-monitor: Poll Base Mainnet gas price and alert when below threshold.
# Usage: ./gas-monitor.sh [-t <threshold_gwei>] [-i <interval_seconds>] [-w <webhook_url>]
# Example: ./gas-monitor.sh -t 0.1 -i 10

set -e

THRESHOLD=0.1
INTERVAL=5
WEBHOOK=""

usage() {
  echo "Usage: $0 [-t <threshold_gwei>] [-i <interval_seconds>] [-w <webhook_url>]"
  echo "  -t: Gas price threshold in gwei (default: $THRESHOLD)"
  echo "  -i: Polling interval in seconds (default: $INTERVAL)"
  echo "  -w: Webhook URL to POST alert when gas below threshold (optional)"
  exit 1
}

while getopts "t:i:w:h" opt; do
  case "$opt" in
    t) THRESHOLD=$OPTARG ;;
    i) INTERVAL=$OPTARG ;;
    w) WEBHOOK=$OPTARG ;;
    h) usage ;;
    *) usage ;;
  esac
done

# Check cast is available
if ! command -v cast &> /dev/null; then
  echo "Error: 'cast' command not found. Install Foundry."
  exit 1
fi

# Check BASE_RPC_URL
: "${BASE_RPC_URL:?Set BASE_RPC_URL environment variable to a Base Mainnet RPC endpoint.}"

echo "Starting gas monitor. Polling every ${INTERVAL}s. Alert if base-fee <= ${THRESHOLD} gwei."
echo "Press Ctrl+C to stop."

while true; do
  # cast base-fee returns wei
  GWEI_WEI=$(cast base-fee --rpc-url "$BASE_RPC_URL" 2>/dev/null || echo "0")
  # Convert to gwei (1 gwei = 1e9 wei)
  GWEI=$(echo "scale=6; $GWEI_WEI / 1000000000" | bc -l 2>/dev/null || echo "0")
  TIMESTAMP=$(date -u +"%Y-%m-%d %H:%M:%S UTC")
  if (( $(echo "$GWEI <= $THRESHOLD" | bc -l) )); then
    MSG="[ALERT] $TIMESTAMP Base gas: ${GWEI} gwei <= ${THRESHOLD} gwei"
    echo "$MSG" >&2
    if [ -n "$WEBHOOK" ]; then
      curl -s -X POST -H "Content-Type: application/json" -d "{\"text\":\"$MSG\"}" "$WEBHOOK" > /dev/null || true
    fi
  else
    echo "[INFO] $TIMESTAMP Base gas: ${GWEI} gwei"
  fi
  sleep "$INTERVAL"
done
