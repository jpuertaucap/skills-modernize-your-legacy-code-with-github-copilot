'use strict';

const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;

function parseAmount(value) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) {
    throw new RangeError('Enter a non-negative amount with up to two decimal places.');
  }

  const dollars = BigInt(match[1]);
  const cents = BigInt((match[2] ?? '').padEnd(2, '0') || '0');
  const amountCents = dollars * 100n + cents;

  if (amountCents > BigInt(MAX_AMOUNT_CENTS)) {
    throw new RangeError('Amount exceeds the maximum of 999999.99.');
  }

  return Number(amountCents);
}

function formatBalance(balanceCents) {
  const dollars = Math.floor(balanceCents / 100);
  const cents = balanceCents % 100;
  return `${String(dollars).padStart(6, '0')}.${String(cents).padStart(2, '0')}`;
}

function createAccount(initialBalanceCents = INITIAL_BALANCE_CENTS) {
  if (!Number.isInteger(initialBalanceCents)
      || initialBalanceCents < 0
      || initialBalanceCents > MAX_AMOUNT_CENTS) {
    throw new RangeError('Initial balance must be between 0.00 and 999999.99.');
  }

  function validateAmount(amountCents) {
    if (!Number.isInteger(amountCents)
        || amountCents < 0
        || amountCents > MAX_AMOUNT_CENTS) {
      throw new RangeError('Amount must be between 0.00 and 999999.99.');
    }
  }

  let balanceCents = initialBalanceCents;

  return {
    getBalance() {
      return balanceCents;
    },
    credit(amountCents) {
      validateAmount(amountCents);
      if (balanceCents + amountCents > MAX_AMOUNT_CENTS) {
        return false;
      }

      balanceCents += amountCents;
      return true;
    },
    debit(amountCents) {
      validateAmount(amountCents);
      if (balanceCents < amountCents) {
        return false;
      }

      balanceCents -= amountCents;
      return true;
    },
  };
}

async function runAccountingApp(input = stdin, output = stdout) {
  const prompt = readline.createInterface({ input, output });
  const account = createAccount();

  try {
    const lines = prompt[Symbol.asyncIterator]();
    const ask = async (message) => {
      output.write(message);
      const { value, done } = await lines.next();
      return done ? null : value;
    };
    let running = true;

    while (running) {
      output.write('--------------------------------\n');
      output.write('Account Management System\n');
      output.write('1. View Balance\n');
      output.write('2. Credit Account\n');
      output.write('3. Debit Account\n');
      output.write('4. Exit\n');
      output.write('--------------------------------\n');
      const choiceInput = await ask('Enter your choice (1-4): ');
      if (choiceInput === null) {
        break;
      }
      const choice = choiceInput.trim();

      switch (choice) {
        case '1':
          output.write(`Current balance: ${formatBalance(account.getBalance())}\n`);
          break;
        case '2':
        case '3': {
          const transaction = choice === '2' ? 'credit' : 'debit';
          const amountText = await ask(`Enter ${transaction} amount: `);
          if (amountText === null) {
            running = false;
            break;
          }
          let amountCents;

          try {
            amountCents = parseAmount(amountText);
          } catch (error) {
            if (!(error instanceof RangeError)) {
              throw error;
            }
            output.write(`Invalid amount. ${error.message}\n`);
            break;
          }

          if (transaction === 'credit') {
            if (!account.credit(amountCents)) {
              output.write('Credit would exceed the maximum balance of 999999.99.\n');
              break;
            }
            output.write(`Amount credited. New balance: ${formatBalance(account.getBalance())}\n`);
          } else if (!account.debit(amountCents)) {
            output.write('Insufficient funds for this debit.\n');
          } else {
            output.write(`Amount debited. New balance: ${formatBalance(account.getBalance())}\n`);
          }
          break;
        }
        case '4':
          running = false;
          break;
        default:
          output.write('Invalid choice, please select 1-4.\n');
      }
    }

    output.write('Exiting the program. Goodbye!\n');
  } finally {
    prompt.close();
  }
}

if (require.main === module) {
  runAccountingApp().catch((error) => {
    console.error('Unable to run the accounting application:', error);
    process.exitCode = 1;
  });
}

module.exports = {
  createAccount,
  formatBalance,
  parseAmount,
  runAccountingApp,
};
