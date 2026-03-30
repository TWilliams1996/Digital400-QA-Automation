# [AUTO GENERATED] Order Pad: Cost Centre Selection and Approval Workflow for Expense Tracking

# 📝 Order Pad – Cost Centre Selection & Approval Flow

## Business Context

User wants to place an order using an assigned cost centre for company expense tracking and approval workflow.

This ensures:

- Proper budget control
Proper budget control

- Department-wise spend tracking
Department-wise spend tracking

- Approval routing based on cost centre
Approval routing based on cost centre

## Actors

- Employee – Creates and submits order
Employee – Creates and submits order

- Approver – Reviews and approves/rejects order
Approver – Reviews and approves/rejects order

- System – Validates cost centre authorization
System – Validates cost centre authorization

## Preconditions

- User is logged into the system
User is logged into the system

- User has at least one cost centre assigned
User has at least one cost centre assigned

- Product catalog is available
Product catalog is available

- Approval workflow is configured
Approval workflow is configured

## Business Rules

- Default cost centre is auto-selected based on user profile.
Default cost centre is auto-selected based on user profile.

- User can change cost centre only to assigned cost centres.
User can change cost centre only to assigned cost centres.

- If user selects unauthorized cost centre → show error message:“You are not authorized to use this cost centre.”
If user selects unauthorized cost centre → show error message:

“You are not authorized to use this cost centre.”

- Order must not proceed without valid cost centre.
Order must not proceed without valid cost centre.

- Order amount exceeding budget → send for approval.
Order amount exceeding budget → send for approval.

- Approval notification sent to mapped approver.
Approval notification sent to mapped approver.

## Main Flow (Happy Path)

- Employee logs into Order Pad.
Employee logs into Order Pad.

- Adds products to cart.
Adds products to cart.

- Default cost centre auto-selected.
Default cost centre auto-selected.

- Employee reviews and submits order.
Employee reviews and submits order.

- System validates cost centre.
System validates cost centre.

- Order routed to Approver.
Order routed to Approver.

- Approver approves order.
Approver approves order.

- Order status = Approved.
Order status = Approved.

## Alternative Flow

### A1 – User Changes Cost Centre

- User selects another assigned cost centre.
User selects another assigned cost centre.

- System validates selection.
System validates selection.

- Order proceeds normally.
Order proceeds normally.

### A2 – Budget Exceeded

- System detects budget limit exceeded.
System detects budget limit exceeded.

- Order routed for higher-level approval.
Order routed for higher-level approval.

## Failure Conditions

Scenario

Expected Result

Unauthorized cost centre selected

Show error message

No cost centre assigned

Disable submit button

Budget exceeded & no approver configured

Show system validation error

Session expired

Redirect to login

## Success Criteria

- Order placed successfully
Order placed successfully

- Correct cost centre mapped to order
Correct cost centre mapped to order

- Approval workflow triggered correctly
Approval workflow triggered correctly

- Order visible in “My Orders”
Order visible in “My Orders”

- Audit log created
Audit log created

## QA Validation Checklist (For Automation)

✅ Verify default cost centre auto-population✅ Verify dropdown shows only assigned cost centres✅ Verify unauthorized API manipulation blocked✅ Verify approval workflow triggered✅ Verify error messages UI + API level✅ Verify audit log entry

