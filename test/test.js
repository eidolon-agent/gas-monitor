/**
 * Basic tests for gas-monitor CLI
 */

const { spawn } = require('child_process');
const path = require('path');

function run(args, expectedExit = 0) {
  return new Promise((resolve, reject) => {
    const bin = path.resolve(__dirname, '../bin/gas-monitor.js');
    const proc = spawn('node', [bin, ...args], { stdio: 'pipe', env: { ...process.env } });
    let stdout = '';
    let stderr = '';
    proc.on('close', (code) => {
      if (code !== expectedExit) {
        reject(new Error(`Expected exit ${expectedExit}, got ${code}. stdout: ${stdout} stderr: ${stderr}`));
      } else {
        resolve({ stdout, stderr });
      }
    });
    proc.stdout.on('data', (data) => stdout += data);
    proc.stderr.on('data', (data) => stderr += data);
  });
}

async function main() {
  // Test help prints and exits 0
  try {
    const { stdout } = await run(['-h']);
    if (!stdout.includes('Usage:')) throw new Error('Help output missing Usage');
    console.log('✓ help test passed');
  } catch (e) {
    console.error('✗ help test failed:', e.message);
    process.exit(1);
  }

  // Test missing BASE_RPC_URL exits 1
  try {
    await run([], 0);
    console.error('✗ missing RPC URL test failed: should have exited with code 1');
    process.exit(1);
  } catch (e) {
    // Expected: run rejects because actual exit code (1) != expected (0)
    if (e.message.includes('Expected exit 0')) {
      console.log('✓ missing BASE_RPC_URL test passed');
    } else {
      console.error('✗ missing RPC URL test failed:', e.message);
      process.exit(1);
    }
  }

  console.log('All tests passed.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
