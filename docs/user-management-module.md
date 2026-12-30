# User Management module

Maps to the Assignment 1 report: classes `User`, `Student` and `Teacher` (2.1), and the use cases Login, Logout and Manage Student Accounts (6.3).

## What it does

| Use case | Who | Where |
|---|---|---|
| Sign up, log in, log out | Student, Teacher | `features/authentication` |
| See students | Teacher | `features/user-management/ManageStudentsPage` |
| Add a student to a class | Teacher | Same page |
| Change a learning level | Teacher | Same page |
| Edit a name, remove from a class | Teacher | Same page, using `supabase/migrations/0004_manage_students.sql` |

Every new account starts as a student. A teacher account is set up in the Supabase SQL Editor, so nobody can make themselves a teacher. The login page has a student view and a teacher view, but the role always comes from the database.

## How it fits together

| Layer | File | Job |
|---|---|---|
| Screen | `ManageStudentsPage.tsx` | Shows students and buttons |
| Service | `studentAccountService.ts` | Reads and updates students in Supabase |
| Login | `authService.ts` | Log in, sign up, log out, friendly messages |
| Page access | `RequireRole.tsx` | Sends users away from pages that are not for their role |
| Database rules | `supabase/migrations/0002_auth_rls.sql` | Decide which rows each user can read or change |

## Quality attributes and evidence

| Attribute | Design decision | Evidence | Show it in the demo |
|---|---|---|---|
| Security | Pages are checked by role, and the database has its own access rules. Supabase Auth stores passwords, not our tables | Tests: "a student is sent away from Manage Students", "a student who already has a teacher cannot be taken" | Log in as a student and open `/teacher/students` |
| Usability | Technical errors are replaced with simple words. Each role sees only the menu it needs | Tests: "a wrong password gives a simple message", "a username with spaces is stopped before it is sent" | Type a wrong password |
| Maintainability | The screen, the database code and the login code are in separate files | The page never calls Supabase directly | Open the two files in `user-management` |

Run these tests with `npx vitest run tests/userManagement.spec.tsx`. They use a fake database, so the real database rules are shown in the live demo.

## Difference from the report

The report shows our own application server between the app and the database. We use Supabase for this instead: it provides the API and login, and its access rules protect the data.

## Known limits

- A teacher cannot create or delete student accounts in the app.
- Creating a teacher account is a manual step.
- A teacher cannot reset a forgotten password in the app.