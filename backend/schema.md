# DynamoDB Schema Design

Zuno utilizes Amazon DynamoDB for its serverless, scalable data layer. Below is the proposed table structures.

## Table: `ZunoUsers`
Stores user profile and calculated Zuno score.
- **Partition Key**: `userId` (String)

**Attributes:**
- `name` (String)
- `phone` (String)
- `zunoScore` (Number, 0-900)
- `createdAt` (String/ISO)

## Table: `ZunoLedger`
Stores all extracted transactions.
- **Partition Key**: `userId` (String)
- **Sort Key**: `transactionId` (String - UUID or Timestamp)

**Attributes:**
- `item` (String): e.g., "sugar"
- `qty` (Number): e.g., 2
- `price` (Number): e.g., 80
- `customer` (String): e.g., "Ramesh"
- `transaction_type` (String): "cash" or "credit"
- `status` (String): "completed" (for cash) or "pending" (for credit)
- `createdAt` (String/ISO)

**Global Secondary Index (GSI):**
- Index Name: `CustomerIndex`
- Partition Key: `customer` (String)
- Sort Key: `createdAt` (String/ISO)
*(Useful for the Udhaar Recovery Agent to group outstanding debts by customer)*
