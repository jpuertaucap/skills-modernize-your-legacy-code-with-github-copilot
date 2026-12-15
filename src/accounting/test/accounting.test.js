'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const { createAccount, formatBalance, parseAmount } = require('../index.js');

const appPath = path.resolve(__dirname, '..', 'index.js');

test('money conversion represents cents exactly', () => {
  assert.equal(parseAmount('25.5'), 2550);
  assert.equal(parseAmount('25.50'), 2550);
  assert.equal(formatBalance(102_550), '001025.50');
});

test('account operations update the latest balance and allow zero transactions', () => {
  const account = createAccount();
  assert.equal(account.getBalance(), 100_000);
  assert.equal(account.credit(2_550), true);
  assert.equal(account.getBalance(), 102_550);
  assert.equal(account.debit(2_550), true);
  assert.equal(account.getBalance(), 100_000);
  assert.equal(account.credit(0), true);
  assert.equal(account.debit(0), true);
});

test('account rejects an unaffordable debit without changing the balance', () => {
  const account = createAccount(100_000);
  assert.equal(account.debit(100_001), false);
  assert.equal(account.getBalance(), 100_000);
});

test('account prevents balance overflow without changing the balance', () => {
  const fullAccount = createAccount(99_999_999);
  assert.equal(fullAccount.credit(1), false);
  assert.equal(fullAccount.getBalance(), 99_999_999);
  assert.throws(() => fullAccount.debit(100_000_000), RangeError);
});

function runApp(input) {
  const result = spawnSync(process.execPath, [appPath], {
    encoding: 'utf8',
    input,
  });

  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('COB-001 initializes and displays the opening balance', () => {
  const output = runApp('1\n4\n');
  assert.match(output, /1\. View Balance\n2\. Credit Account\n3\. Debit Account\n4\. Exit/);
  assert.match(output, /Current balance: 001000\.00/);
  assert.equal((output.match(/Account Management System/g) ?? []).length, 2);
});

test('COB-002 credits 25.50 and retains it for a balance inquiry', () => {
  const output = runApp('2\n25.50\n1\n4\n');
  assert.match(output, /Amount credited\. New balance: 001025\.50/);
  assert.match(output, /Current balance: 001025\.50/);
});

test('COB-003 accepts a zero-value credit', () => {
  const output = runApp('2\n0.00\n1\n4\n');
  assert.match(output, /Amount credited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('COB-004 debits 25.50 from the available balance', () => {
  const output = runApp('3\n25.50\n1\n4\n');
  assert.match(output, /Amount debited\. New balance: 000974\.50/);
  assert.match(output, /Current balance: 000974\.50/);
});

test('COB-005 accepts a debit equal to the available balance', () => {
  const output = runApp('3\n1000.00\n1\n4\n');
  assert.match(output, /Amount debited\. New balance: 000000\.00/);
  assert.match(output, /Current balance: 000000\.00/);
});

test('COB-006 rejects a debit greater than the available balance', () => {
  const output = runApp('3\n1000.01\n1\n4\n');
  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.doesNotMatch(output, /Amount debited\./);
});

test('COB-007 accepts a zero-value debit', () => {
  const output = runApp('3\n0.00\n1\n4\n');
  assert.match(output, /Amount debited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('COB-008 retains changes across multiple operations', () => {
  const output = runApp('2\n50.00\n3\n20.00\n1\n4\n');
  assert.match(output, /Amount credited\. New balance: 001050\.00/);
  assert.match(output, /Amount debited\. New balance: 001030\.00/);
  assert.match(output, /Current balance: 001030\.00/);
});

test('COB-009 reports an invalid menu choice and then accepts a valid one', () => {
  const output = runApp('5\n1\n4\n');
  assert.match(output, /Invalid choice, please select 1-4\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.equal((output.match(/Account Management System/g) ?? []).length, 3);
});

test('COB-010 exits without displaying another menu', () => {
  const output = runApp('4\n');
  assert.match(output, /Exiting the program\. Goodbye!/);
  assert.equal((output.match(/Account Management System/g) ?? []).length, 1);
});

test('COB-011 initializes a fresh process to the opening balance', () => {
  const firstProcess = runApp('2\n25.50\n4\n');
  const secondProcess = runApp('1\n4\n');
  assert.match(firstProcess, /Amount credited\. New balance: 001025\.50/);
  assert.match(secondProcess, /Current balance: 001000\.00/);
});

test('COB-012 reaches the maximum representable balance', () => {
  const output = runApp('2\n998999.99\n');
  assert.match(output, /Amount credited\. New balance: 999999\.99/);
});
