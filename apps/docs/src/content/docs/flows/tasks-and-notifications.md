---
title: Tasks and notifications
description: Assignment with assignee and followers, tasks, comments, notifications with preferences, and the My work view.
sidebar:
  order: 23
---

- Every order (and item, and task) has one main assignee and any number of followers. An order also has a slot per responsibility that applies to it. Only explicit choices are stored. Defaults come from the responsibility and are derived on read (ADR 0055).
- Notifications are written by `followUp` steps after a command commits, as the system, for members who may see the subject and did not turn the kind off. The actor is never notified.
- A database trigger pushes a signal on every notification insert or read change. The web app listens and streams the unread count (ADR 0094).
- My work is derived on read from assignments, responsibilities, staffing and run sheet recipients. It is never stored (ADR 0110).

## Assignment

```mermaid
flowchart TD
    A["assignment.assign, follow, unfollow"] --> B["Assignment and AssignmentFollower rows: explicit choices only"]
    C["Responsibility: default assignee and followers"] --> D["deriveAssignment"]
    B --> D
    D --> E["assignee and followers with source EXPLICIT or DEFAULT"]
    B --> F["sync_record_relations.sql trigger"]
    C --> F
    F --> G["RecordRelation projection (ADR 0113)"]
    E --> H["Gates: ASSIGNEE gate reads the main assignee"]
    E --> I["Notification audience"]
    E --> J["Run sheet recipients"]
```

1. `assignment.assign` (`packages/core/src/features/assignment/write-operations.ts`, `order:write`) sets the main assignee, or with `responsibilityId` the assignee for that responsibility on an order. Assignee and followers must be members. For a task it also needs `task:write`. `assignment.follow|unfollow` need `order:read`, so a member can follow or leave a default. Follow rows carry an `effect` of `FOLLOW` or `UNFOLLOW`.
2. `deriveAssignment` (`packages/core/src/features/assignment/derive-assignment.ts`) returns the explicit assignee, else the responsibility's default. Followers are the defaults minus explicit unfollows, plus explicit follows. `assignment.list|listMine` return a `source` per person.
3. Which responsibilities apply to an order is derived from its active lines' item types. No rows are created when lines change.
4. `RecordRelation` (creator, assignee, follower per slot) is a trigger projection (`packages/db/sql/sync_record_relations.sql`, ADR 0113). Read it, never write it.
5. A new order gets the creating member as main assignee. `notifyCreatedAssignee` tells the assignee once (`packages/core/src/features/notification/follow-ups.ts`).

## Notification

```mermaid
sequenceDiagram
    autonumber
    participant S as Surface
    participant X as core execute()
    participant F as followUp
    participant R as reachableRecipients
    participant DB as Postgres
    participant W as Web app listener
    participant B as Browser
    S->>X: command (for example order.changeStatus or comment.create)
    X->>DB: commit command and audit
    X->>F: notifyStatusChanged, notifyCommentAdded and similar
    F->>F: audience from orderPeople (assignees and followers) and creator
    F->>R: notify() with kind and users
    R->>DB: members, preferences with enabled false
    R->>R: drop the actor, opted-out and members without read access
    R->>DB: insert Notification rows as system with data snapshot
    DB->>DB: trigger pg_notify on insert or readAt change
    DB-->>W: payload with organizationId and recipientUserId
    W-->>B: stream unread count
    B->>X: notification.list, markRead
```

1. `notify` (`packages/core/src/features/notification/notify.ts`) drops the actor and duplicates, then `reachableRecipients` (`packages/core/src/features/notification/recipient-access.ts`) keeps members who did not turn the kind off and who hold the needed `read` permissions (for example `order:read`, and `runSheet:read` for `RUN_SHEET_SENT`). A task notification without an order needs `task:read`. Rows are written as the system with a snapshot of display facts (ADR 0051).
2. Kinds: `ASSIGNED`, `RUN_SHEET_SENT`, `ORDER_STATUS_CHANGED`, `PAYMENT_RECEIVED`, `COMMENT_ADDED`, `COMMENT_MENTIONED`, `QUOTE_ANSWERED` (`packages/core/src/features/notification/schema.ts`).
3. Triggers of notifications seen in code: `assignment.assign` (`notifyAssigned`), `order.create|createFromTemplate` (`notifyCreatedAssignee`), `order.changeStatus` (`notifyStatusChanged`, everyone on the order), `runSheet.publish` (`notifyRunSheetSent`, the stored recipients), `comment.create|update` (`comment-follow-ups.ts`) and `packages/core/src/features/payment/apply-signal-operation.ts` (`notifyPaymentReceived`). Task assignment is covered by `task-follow-ups.ts`. `QUOTE_ANSWERED` is in `quote-follow-ups.ts`.
4. A comment notifies the order's assignees and followers and its creator, and for a reply also the parent comment's author. A mentioned colleague gets `COMMENT_MENTIONED` instead of `COMMENT_ADDED`.
5. `notificationPreference.list|set` (`packages/core/src/features/notification-preference/operations.ts`, `self:read` and `self:write`) turn a kind off or on per member and organization. Everything is on by default, and notifications already made are kept.
6. `notification.list|unreadCount|markRead|markUnread|markAllRead|delete` (`packages/core/src/features/notification/`) are all `self:*` operations.
7. `packages/db/sql/notify_notification.sql` calls `pg_notify('notification', ...)` on insert and on update of `readAt`. `apps/web/src/server/notification-listener.ts` listens on one connection, and `apps/web/src/app/api/notifications/stream/route.ts` streams it to the browser. The trigger writes nothing.

## Comments

`comment.create|update|archive` (`packages/core/src/features/comment/write-operations.ts`, `comment:write`) attach a comment to an order, or to one line of it, with one level of replies and `@` mentions (ADR 0115). Creation needs `order:read` on the order. Each command also runs `regenerateForLine`, because run sheets carry comments and a change makes a new version. Deleting someone else's comment needs `comment:delete`.

## Tasks

- A task (`task.create|update|complete|reopen|move|linkOrder|archive`, `packages/core/src/features/task/`) has an organization-defined type and needs nothing else. Customer, contact, order, due time, assignee, note and rooms are optional (ADR 0117, 0120).
- A task without an order has a status, one of the statuses flagged `tasks`. `task.move` uses the same move rule and gates as orders (`moveRuleOf` in `packages/core/src/features/order-status/move-rule.ts`, ADR 0121).
- Rooms held by a task are `Occupancy` rows written only by `syncTaskHolds` (`packages/core/src/features/task/sync-task-holds.ts`, ADR 0120).
- Assigning a task notifies the new assignee once per assignment (`tellAssignee` in `packages/core/src/features/notification/task-follow-ups.ts`).

## My work

1. `myWork.view` (`packages/core/src/features/my-work/operations.ts`, `self:read`) returns the caller's timeline for at most 14 days: one card per order per day with timed lines that concern the caller. Cards need `order:read`.
2. "Concerns me" is derived in `packages/core/src/features/my-work/concerns.ts`: main assignee or follower of the order, assignee or follower of a responsibility on it, staffed on a line, assignee or follower of a line's item, or run sheet recipient.
3. `myWork.tasks` returns what the caller must act on, grouped `BLOCKED`, `LATE`, `TODAY`, `SOON` and `WAITING`. Kinds include `HARD_CLASH`, `RUN_SHEET_BLOCKED`, `RUN_SHEET_UNSENT`, `HOLD_EXPIRES`, `QUOTE_WAITING`, `UNREAD_MESSAGES` and `TASK_DUE`.
4. `myWork.dismissTask` (`self:write`) dismisses one for the caller alone. It returns when its stored facts change (ADR 0114).

## Related

- ADR 0034 – Fixed access roles and configurable responsibilities
- ADR 0051 – Single source of truth: owned, derived, projected and snapshot data
- ADR 0055 – Assignments store only explicit choices; the rest is derived
- ADR 0094 – In-app notifications
- ADR 0110 – My work is the start page; the assistant moves to `/assistant`
- ADR 0113 – Record access by relation
- ADR 0114 – Dismissing a Needs you task
- ADR 0115 – Comments on orders and lines
- ADR 0117 – Tasks around a customer, before or beside an order
- ADR 0120 – A task is optional all the way down, and can set rooms aside
- ADR 0121 – Tasks without an order move through the pipeline like orders
- Specs: `docs/specs/assignments-and-responsibilities.md`, `docs/specs/tasks.md`
