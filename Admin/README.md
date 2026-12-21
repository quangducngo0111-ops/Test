# Teacher workspace — class, student and result management

Admin URL: https://quangducngo0111-ops.github.io/Test/Admin/

The teacher interface is served from a **private Google Apps Script Web App**, using `Admin/Code.gs` and `Admin/index.html` (HTML file name: `Index`). The GitHub-hosted static file is source code only; it does not provide teacher authentication or write access by itself.

## Setup / deployment

1. In the existing dedicated Admin Apps Script project (or a new standalone project), copy the current `Admin/Code.gs` into `Code.gs` and add `Admin/index.html` as an HTML file named `Index`.
2. In Project Settings → Script Properties, set `SC_ADMIN_EMAILS` to comma-separated teacher email addresses. Empty means deny all access.
3. Deploy → Manage deployments → Edit → new version. Choose **Execute as: User accessing the web app** and restrict who can access it to the institution's account audience where available.
4. Each permitted teacher must also have permission to access the Google Sheet [Theo dõi BTVN](https://docs.google.com/spreadsheets/d/1pBSYFuiN6FNVrce1nMTUQa2INLyTrqrx4r7XWs_rVAA/edit).
5. Test both an allowed teacher account and an unlisted account. The latter must be denied.

## Roster tabs

The first call to `adminListRoster()` creates the following tabs if they do not exist:
- `CLASSES`: Class ID, Mã lớp, Tên lớp, Trạng thái, Cập nhật lúc.
- `STUDENTS`: Student ID, Họ tên, Mã lớp, Trạng thái, Cập nhật lúc.

If the roster tabs are first created while old result data exists, unique student/class pairs are imported from `PRACTICE_RESULTS` and `TEST_RESULTS`. The nine legacy class codes are seeded automatically. Existing score tabs are preserved.

The roster interface lets teachers:
- add a class or update its display name;
- temporarily deactivate/reactivate a class;
- add a student to a class or edit the student's name/class;
- deactivate/reactivate a student without deleting historical scores.

Active students from active classes are shown in the portal login dropdown. Deactivated entries remain in the spreadsheet for historical continuity but cannot be selected for new submissions.

## Results dashboard

The dashboard continues to read `PRACTICE_RESULTS`, `TEST_RESULTS`, `Writing Full` and `Writing Task 1`. It keeps the existing filters, duplicate-attempt grouping and CSV export. Roster mutations write directly to the workbook; score records are not altered.

Do not deploy this Admin app as "Execute as Me" for anonymous access. The public student roster endpoint belongs to the separate result receiver deployment, not this private Admin app.
