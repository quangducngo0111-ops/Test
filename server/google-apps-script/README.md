# Smartcom IELTS → Google Sheets receiver + roster

Destination: [Theo dõi BTVN](https://docs.google.com/spreadsheets/d/1pBSYFuiN6FNVrce1nMTUQa2INLyTrqrx4r7XWs_rVAA/edit)

The receiver keeps the existing result tabs and appends only new result rows:
- `PRACTICE_RESULTS`
- `TEST_RESULTS`
- `_SC_ATTEMPT_INDEX` for idempotent attempt IDs

It now also manages/read-validates the student roster in:
- `CLASSES`: `Class ID, Mã lớp, Tên lớp, Trạng thái, Cập nhật lúc`
- `STUDENTS`: `Student ID, Họ tên, Mã lớp, Trạng thái, Cập nhật lúc`

## First-time roster migration

The first request to `/exec?action=roster` or the teacher admin setup creates these two tabs if missing. It seeds the nine legacy class codes and imports distinct student/class pairs from existing `PRACTICE_RESULTS` and `TEST_RESULTS` rows. Existing result tabs are not renamed, cleared, or rewritten. New classes and students are then maintained from the teacher workspace.

The student list endpoint is read-only and returns only active class codes and active student names/IDs. Those names are therefore visible to anyone who can access the public portal; do not put confidential student information in the display-name field. Choosing a name is an identification workflow, not password-based authentication.

## Deploy the result receiver

> A GitHub commit does not change the running Apps Script deployment. The following steps are required in the Google account that owns/has access to the existing spreadsheet.

1. Back up the current Apps Script project and deployment settings. If it handles other unrelated workflows, use a dedicated receiver project.
2. Copy the complete current `server/google-apps-script/Code.gs` into that project.
3. Save and authorize Google Sheets access.
4. Deploy → Manage deployments → Edit the existing Web App → create a **new version**. Keep the currently used deployment URL if updating that deployment. Configure **Execute as: Me** and access according to institution policy; the student-facing portal needs public read access to the roster and result submission.
5. Verify `/exec?action=health` returns `ok:true`, `ready:true`, and version `2026-12-21-roster-v1`.
6. Verify `/exec?action=roster` returns `schema:"sc-student-roster-v1"`, active classes and students. If the roster is empty apart from classes, add students through the teacher workspace.
7. Ensure the actual deployed `/exec` URL matches the `ENDPOINT` constants in both `assets/student-roster.js` and `Practice/shared/attempt-history.js`.
8. Submit one test attempt for a roster student. Verify a row appears in the expected result tab and the same attempt ID appears in `_SC_ATTEMPT_INDEX`. Verify `/exec?action=status&attemptId=...` returns `recorded:true`.

The receiver validates that the submitted student ID, name and class match an active roster entry. Older clients that do not send a student ID are accepted only when the name/class pair uniquely identifies one active student. Unknown, inactive or mismatched student/class pairs are rejected.

## Deploy the teacher workspace

The teacher interface is a separate, private Apps Script Web App. It is not the public GitHub page itself.

1. Use the existing dedicated Admin Apps Script project if it is already deployed, or create a new standalone project.
2. Copy the current `Admin/Code.gs` into `Code.gs`; add `Admin/index.html` as an HTML file named `Index`.
3. In Script Properties, set `SC_ADMIN_EMAILS` to the comma-separated teacher email addresses allowed to manage the roster and view results. Empty means deny all.
4. Deploy → Manage deployments → Edit → new version. Set **Execute as: User accessing the web app**. Restrict access to the institution's account audience where available. Each teacher must also have Google Sheets permission to the workbook.
5. Test with an allowed teacher and an unlisted account. The unlisted account must not view or change roster or results.

The Admin page adds and edits class display names, activates/deactivates classes, adds/edits students, and activates/deactivates students. Deactivation preserves old score rows and student records. Do not deploy the private Admin project as "Execute as Me" for anonymous access.

## Frontend behavior

- The portal login loads active classes and students from the receiver API. Selecting a class filters the student dropdown.
- Every roster student has a unique `Student ID`. The portal stores that ID with the existing local profile and sends it with each result.
- The shared recorder continues to write to `PRACTICE_RESULTS` and `TEST_RESULTS`; it does not send result data to GitHub.
- The receiver keeps duplicate-attempt protection via `attemptId`. Do not automatically resend old unverified outbox entries.
- Existing browser-local records remain local. Historical rows are not deleted or rewritten.
- This project does not add password authentication or prove the person using a selected student name is that student.

## Submission field contract

`mode, name, className, studentId, skill, practiceType, practiceId, score, total, percent, attemptId, durationSeconds, details, submittedAt`
