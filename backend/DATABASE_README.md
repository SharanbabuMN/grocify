# Debt Manager Database Schema Documentation

This document describes the PostgreSQL schema designed for the Debt Manager application. The schema is normalized, relies on UUIDs for all primary keys, and strictly enforces referential integrity through foreign keys.

## Core Concepts
- **Immutability:** The Ledger table is append-only. Financial records are never updated or deleted.
- **Normalization:** Avoids data duplication.
- **Data Integrity:** Strict foreign keys and unique constraints.

## Table Details

### 1. `roles` & `permissions` & `role_permissions`
- **Purpose**: Role-Based Access Control (RBAC).
- **Constraints**: Role and Permission names are unique.

### 2. `users`
- **Purpose**: Core application users (Super Admin, Owner, Manager).
- **Relationships**: `role_id` -> `roles(id)`.
- **Soft Deletes**: Uses `deleted_at` and `deleted_by`.

### 3. `trust_levels`
- **Purpose**: Categorize customers based on creditworthiness.
- **Constraints**: Unique `name`.

### 4. `customers`
- **Purpose**: Stores the people holding debt in the system.
- **Relationships**: `trust_level_id` -> `trust_levels(id)`.
- **Constraints**: Unique `phone` and `customer_code`.

### 5. `credit_accounts`
- **Purpose**: Tracks the CURRENT aggregated credit state of a customer.
- **Relationships**: `customer_id` -> `customers(id)` (1-to-1).

### 6. `ledger_entries`
- **Purpose**: **THE MOST IMPORTANT TABLE.** This tracks every financial operation (Credit, Payment, Reversal) chronologically. It acts as the single source of truth for all balances.
- **Polymorphism**: `reference_type` describes what generated the entry (e.g., "PAYMENT", "CREDIT_SALE"). `reference_id` stores the UUID of that generating entity.

### 7. `credit_sales`
- **Purpose**: Represents a transaction where debt was issued.
- **Relationships**: `customer_id` -> `customers(id)`.
- **Constraints**: Unique `invoice_number`.

### 8. `payment_providers` & `payments`
- **Purpose**: Tracks inbound payments and their statuses (Pending, Success, Failed).
- **Relationships**: A payment belongs to a customer and a provider.

### 9. `reminders` & `notifications`
- **Purpose**: Tracks automated debt reminders and the physical notifications (SMS/Email/WhatsApp) sent.

### 10. `override_logs`
- **Purpose**: An audit log specifically for instances where a customer's standard credit limit (based on their Trust Level) was manually overridden.

### 11. `audit_logs`
- **Purpose**: Tracks actions performed by users in the system (e.g., changes to critical settings, user creations).

## Setup Instructions
1. Configure your `.env` with a valid `DATABASE_URL`.
2. Run `npm run prisma:generate` to generate the client.
3. Run `npm run prisma:migrate` (which will apply the schema and run the seed script automatically).
