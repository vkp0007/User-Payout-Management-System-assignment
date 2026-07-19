# User Payout Management System

## Overview

This project implements an **Affiliate User Payout Management System**
using **Node.js, Express.js, MongoDB, and Mongoose**. It manages users,
wallets, sales, payouts, and withdrawals while ensuring data consistency
through MongoDB transactions.

------------------------------------------------------------------------

# 1. Low-Level Design (LLD)

## Architecture

``` text
                    Client
                       │
                  HTTP Request
                       │
                 Express Routes
                       │
                 Controllers
                       │
                   Services
                       │
        ┌──────────────┼──────────────┐
        │              │              │
     User Model     Sale Model    Wallet Model
        │              │              │
        └──────────────┼──────────────┘
                       │
                Payout Model
                       │
                Withdrawal Model
                       │
                    MongoDB
```

## Request Flow (Create Sale)

``` text
Client
   │
POST /sales
   │
Sale Route
   │
Sale Controller
   │
Sale Service
   │
Validate User
   │
Create Sale
   │
MongoDB
   │
Response
```

------------------------------------------------------------------------

# 2. Database Schema & Relationships

## User

| Field | Type |
|-------|------|
| `_id` | ObjectId |
| `name` | String |
| `email` | String |

### Relationship

```text
User (1)
   │
   ├── Wallet (1)
   ├── Sale (Many)
   ├── Payout (Many)
   └── Withdrawal (Many)
```

## Wallet

| Field | Type |
|-------|------|
| `_id` | ObjectId |
| `userId` | ObjectId |
| `withdrawableBalance` | Number |
| `lastWithdrawalAt` | Date |

## Sale

| Field | Type |
|-------|------|
| `_id` | ObjectId |
| `userId` | ObjectId |
| `product` | String |
| `brand` | String |
| `earning` | Number |
| `status` | Enum |
| `advancePaid` | Boolean |
| `advanceAmount` | Number |

## Payout

| Field | Type |
|-------|------|
| `_id` | ObjectId |
| `userId` | ObjectId |
| `saleId` | ObjectId |
| `amount` | Number |
| `type` | Enum |

## Withdrawal

| Field | Type |
|-------|------|
| `_id` | ObjectId |
| `userId` | ObjectId |
| `amount` | Number |
| `status` | Enum |

------------------------------------------------------------------------

# 3. Class Design

``` text
UserController
    │
    ▼
UserService
    │
    ▼
User Model

-----------------------

SaleController
    │
    ▼
SaleService
    │
    ├── Sale
    ├── Wallet
    └── Payout

-----------------------

AdvancePayoutController
        │
        ▼
AdvancePayoutService
        │
        ├── Sale
        ├── Wallet
        └── Payout

-----------------------

WithdrawalController
        │
        ▼
WithdrawalService
        │
        ├── Wallet
        └── Withdrawal
```

------------------------------------------------------------------------

# 4. API Endpoints

  ---------------------------------------------------------------------------------------
  Method             Endpoint                               Description
  ------------------ -------------------------------------- -----------------------------
  POST               `/users`                               Create a user

  POST               `/sales`                               Create a sale

  PUT                `/sales/:saleId/reconcile`             Approve or reject a sale

  POST               `/advance-payout/run`                  Run advance payout job

  POST               `/withdrawals`                         Create a withdrawal request

  PUT                `/withdrawals/:withdrawalId/recover`   Recover a failed, rejected,
                                                            or cancelled withdrawal
  ---------------------------------------------------------------------------------------

------------------------------------------------------------------------

# 5. Edge Cases & Failure Scenarios

## User

-   Duplicate email
-   Missing name
-   Missing email

## Sale

-   User not found
-   Invalid earning amount
-   Sale already reconciled
-   Invalid reconciliation status

## Advance Payout

-   No pending sales
-   Wallet not found
-   Transaction failure
-   Idempotent execution (no duplicate advance payouts)

## Withdrawal

-   Wallet not found
-   Amount less than or equal to zero
-   Insufficient balance
-   Withdrawal attempted within 24 hours

## Recovery

-   Withdrawal not found
-   Withdrawal already processed
-   Invalid recovery status
-   Wallet not found

## Database

-   Transaction rollback on failure
-   Session cleanup after every transaction

------------------------------------------------------------------------

# 6. Working Implementation

## Tech Stack

### Backend

-   Node.js
-   Express.js

### Database

-   MongoDB
-   Mongoose

### Architecture

-   MVC Pattern
-   Service Layer Architecture

## Features

-   User Management
-   Wallet Management
-   Sale Management
-   Advance Payout Processing
-   Sale Reconciliation
-   Withdrawal Management
-   Withdrawal Recovery
-   MongoDB Transactions

------------------------------------------------------------------------

# 7. Design Decisions & Trade-offs

## Why MongoDB?

-   Flexible document-based database
-   Easy relationship management using ObjectId references
-   Supports multi-document transactions

## Why Service Layer?

Business logic is isolated from controllers, making the codebase easier
to maintain, test, and extend.

## Why MongoDB Transactions?

Transactions ensure wallet updates, payout creation, and sale status
changes are committed together or rolled back together to maintain
consistency.

## Why Separate Wallet Collection?

Wallet data is separated from user profile information to isolate
financial data and simplify balance management.

## Why Constants?

Using constants prevents hard-coded strings and keeps status values
consistent throughout the application.

## Why Idempotent Advance Payout?

Advance payouts are processed only for sales where:

``` text
status = PENDING
advancePaid = false
```

This prevents duplicate payouts when the payout job is executed multiple
times.

------------------------------------------------------------------------


