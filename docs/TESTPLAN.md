# COBOL Account Management Test Plan

## Purpose and scope

This plan captures the behavior implemented by `main.cob`, `operations.cob`,
and `data.cob` for stakeholder validation and as a baseline for the Node.js
migration. It covers the single in-memory account, menu flow, balance display,
credits, debits, and balance lifetime. It does not assume student-specific
rules: the current program has no student records, tuition, fees, holds, or
term-based behavior.

Unless a case says otherwise, start a fresh application process before
executing it. A fresh process initializes the balance to `1000.00`. The
displayed balance is zero-padded to six integer digits and two decimal digits
(for example, `001000.00`).

`Actual Result` and `Status (Pass/Fail)` are `TBD` until a stakeholder executes
the case. Record observed output and mark the status `Pass` or `Fail`.

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| COB-001 | Initialize and view the opening balance | Start a fresh application process. | 1. Confirm the account menu is displayed.<br>2. Enter `1` to view the balance. | The menu lists View Balance, Credit Account, Debit Account, and Exit. The program displays `Current balance: 001000.00` and returns to the menu. | TBD | TBD | Integration: `MainProgram`, `Operations`, and `DataProgram`. |
| COB-002 | Credit a positive amount including cents | Start fresh; opening balance is `1000.00`. | 1. Enter `2`.<br>2. At the credit prompt, enter `25.50`.<br>3. Enter `1` at the next menu. | Credit is accepted; the confirmation and subsequent balance inquiry show `001025.50`. | TBD | TBD | Verifies addition, two-decimal handling, and persistence across operations in one run. |
| COB-003 | Credit zero | Start fresh; opening balance is `1000.00`. | 1. Enter `2`.<br>2. Enter `0.00`.<br>3. Enter `1` at the next menu. | The current implementation accepts the amount and shows `001000.00` as the new and queried balance. | TBD | TBD | Stakeholder decision: confirm whether zero-value credits should be allowed. The code has no positive-amount check. |
| COB-004 | Debit less than the available balance | Start fresh; opening balance is `1000.00`. | 1. Enter `3`.<br>2. At the debit prompt, enter `25.50`.<br>3. Enter `1` at the next menu. | Debit is accepted; the confirmation and subsequent balance inquiry show `000974.50`. | TBD | TBD | Integration: verifies sufficient-funds comparison, subtraction, and write-back. |
| COB-005 | Debit the exact available balance | Start fresh; opening balance is `1000.00`. | 1. Enter `3`.<br>2. Enter `1000.00`.<br>3. Enter `1` at the next menu. | Debit is accepted because the balance is equal to the amount. The new and queried balance is `000000.00`. | TBD | TBD | Confirms the implemented rule is `balance >= debit amount`. |
| COB-006 | Reject a debit greater than the available balance | Start fresh; opening balance is `1000.00`. | 1. Enter `3`.<br>2. Enter `1000.01`.<br>3. Enter `1` at the next menu. | The program displays `Insufficient funds for this debit.` No debit confirmation is shown. The subsequent balance inquiry remains `001000.00`. | TBD | TBD | Verifies a rejected debit does not write a changed balance. |
| COB-007 | Debit zero | Start fresh; opening balance is `1000.00`. | 1. Enter `3`.<br>2. Enter `0.00`.<br>3. Enter `1` at the next menu. | The current implementation accepts the debit and displays `001000.00` as the new and queried balance. | TBD | TBD | Stakeholder decision: confirm whether zero-value debits should be allowed. |
| COB-008 | Retain balance changes across multiple operations | Start fresh; opening balance is `1000.00`. | 1. Credit `50.00`.<br>2. At the next menu, debit `20.00`.<br>3. At the next menu, view the balance. | Credit confirmation is `001050.00`; debit confirmation and final inquiry are `001030.00`. | TBD | TBD | Integration: verifies each operation reads the latest value and writes successful changes to `DataProgram`. |
| COB-009 | Handle an invalid menu choice | Start fresh; opening balance is `1000.00`. | 1. Enter `5` at the menu.<br>2. Enter `1` at the next menu. | The program displays `Invalid choice, please select 1-4.`, redisplays the menu, and the balance inquiry shows `001000.00`. | TBD | TBD | Tests an out-of-range numeric menu selection; no account operation should occur. |
| COB-010 | Exit the application | Start fresh. | 1. Enter `4` at the menu.<br>2. Observe the application after the response. | The program displays `Exiting the program. Goodbye!` and terminates without displaying another menu. | TBD | TBD | End-to-end menu termination. |
| COB-011 | Reinitialize balance in a new process | In the first process, credit `25.50` and then exit. | 1. Start a second application process.<br>2. Enter `1` to view the balance. | The second process displays `001000.00`; the earlier process's `1025.50` balance was not saved across runs. | TBD | TBD | Confirms the current implementation uses working storage, not durable persistence. Stakeholders should confirm desired migration behavior. |
| COB-012 | Reach the maximum representable balance without exceeding it | Start fresh; opening balance is `1000.00`. | 1. Enter `2`.<br>2. Enter `998999.99`. | The credit is accepted and the new balance displays `999999.99`, the maximum value representable by the `PIC 9(6)V99` balance field. | TBD | TBD | Boundary/integration case. Behavior for an amount that would overflow the field is not defined by the current code. |
| COB-013 | Clarify invalid transaction amount handling | Use an isolated test run; do not use an account or environment whose state must be preserved. | 1. Before execution, agree whether to test negative and non-numeric credit/debit input.<br>2. If approved, try each input in a separate run and record the observed behavior. | No pass/fail expectation can be derived from the current business rules. The program has no explicit transaction-input validation; stakeholders must define accepted input and error behavior. | TBD | TBD | Decision needed before defining equivalent Node.js validation tests. COBOL runtime behavior for invalid numeric input may vary. |
