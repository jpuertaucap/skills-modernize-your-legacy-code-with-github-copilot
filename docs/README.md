# COBOL Account Management Programs

The programs under `src/cobol/` form a small, menu-driven account management
system. They model one account with an in-memory balance; the code does not
define student identities or student-specific account policies.

## Files and responsibilities

### `main.cob`

Entry point (`MainProgram`) for the interactive application.

- Displays the account menu and reads a choice.
- Routes balance, credit, and debit requests to `Operations` using the
  operation names `TOTAL `, `CREDIT`, and `DEBIT `.
- Repeats until the user chooses Exit; other choices display an error.

### `operations.cob`

Implements the account actions (`Operations`).

- For `TOTAL `, reads the balance from `DataProgram` and displays it.
- For `CREDIT`, reads an amount, adds it to the balance, writes the result,
  and displays the new balance.
- For `DEBIT `, reads an amount and subtracts it only when the current
  balance is at least that amount; otherwise it displays an insufficient-funds
  message.

### `data.cob`

Provides the account balance storage (`DataProgram`).

- Handles `READ` by copying the stored balance to the caller's balance field.
- Handles `WRITE` by copying the caller's balance into storage.
- Initializes its balance to `1000.00`. The storage is in working storage, so
  the program does not define file or database persistence.

## Account rules represented in the code

- The initial balance is `1000.00`.
- Balances and transaction amounts use `PIC 9(6)V99` fields: up to six
  integer digits and two implied decimal places.
- A debit is rejected when it exceeds the current balance; a debit equal to
  the balance is allowed.
- Credits are added directly. The code does not check that a credit amount is
  positive, and it does not validate transaction input or report numeric input
  errors.
- The balance is held for the life of the program and is not saved across
  runs.

## Student-account scope

Despite the repository's student-account context, these COBOL programs do not
store student identifiers or define student-specific rules such as tuition,
fees, holds, account limits, or term-based behavior. The account rules above
are the only business rules implemented here.

## Node.js accounting application

The consolidated Node.js version is in `src/accounting/index.js`. From that
directory, run `npm install` once to install prerequisites, then use `npm start`
to launch it and `npm test` to run its test suite. It uses only Node.js built-in
modules, so there are no third-party runtime dependencies.
The application keeps its balance in memory for one process, matching the
COBOL program, and represents money in integer cents. It also rejects malformed
or out-of-range amounts and prevents credits from exceeding `999999.99` so an
invalid transaction cannot corrupt the balance. Use the **Run Node.js
Accounting App** configuration in VS Code's Run and Debug panel to launch it.

## Application sequence

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    Note over Data: Holds one balance in working storage
    loop Until the user chooses Exit
        Main->>User: Display menu and prompt for choice
        User->>Main: Enter choice
        alt Choice 1: View balance
            Main->>Ops: CALL TOTAL
            Ops->>Data: CALL READ with balance field
            Data-->>Ops: Return balance
            Ops-->>User: Display current balance
        else Choice 2: Credit account
            Main->>Ops: CALL CREDIT
            Ops->>User: Prompt for credit amount
            User->>Ops: Enter amount
            Ops->>Data: CALL READ with balance field
            Data-->>Ops: Return balance
            Ops->>Ops: Add amount to balance
            Ops->>Data: CALL WRITE with updated balance
            Data-->>Ops: Return
            Ops-->>User: Display new balance
        else Choice 3: Debit account
            Main->>Ops: CALL DEBIT
            Ops->>User: Prompt for debit amount
            User->>Ops: Enter amount
            Ops->>Data: CALL READ with balance field
            Data-->>Ops: Return balance
            alt Balance is sufficient
                Ops->>Ops: Subtract amount from balance
                Ops->>Data: CALL WRITE with updated balance
                Data-->>Ops: Return
                Ops-->>User: Display new balance
            else Insufficient funds
                Ops-->>User: Display insufficient-funds message
            end
        else Choice 4: Exit
            Main->>Main: Set continue flag to NO
        else Invalid choice
            Main-->>User: Display invalid-choice message
        end
    end
    Main-->>User: Display goodbye message
```
