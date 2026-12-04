# Teacher workspace
## Use now
Open https://quangducngo0111-ops.github.io/Test/Admin/ . Sign in to Google Sheets in another tab using an authorized account. Download Practice, Test, Writing Full and Writing Task 1 CSV files using the dashboard links. Select all downloaded files in "Nhập báo cáo CSV". Files are parsed locally in memory, not uploaded. Refreshing closes the imported session. Do not share exported files outside authorized staff.

## Live connection (separate private Apps Script)
1. Create a **new standalone project**, not the result receiver or writing AI project.
2. Copy Admin/Code.gs into Code.gs and Admin/index.html into an HTML file named Index.
3. In Project Settings > Script properties, set SC_ADMIN_EMAILS to a comma-separated list of authorized teacher email addresses. Leave it empty to deny all access.
4. Deploy > New deployment > Web app. Execute as **User accessing the web app**. Restrict access to the institution/account audience where available; never deploy as owner for anonymous access.
5. Authorized teachers must also have permission to read the existing "Theo dõi BTVN" spreadsheet. Authorize the requested read access. Open the private Web App URL and click "Tải dữ liệu Google Sheets".
6. Test an allowed and an unlisted account. Unlisted accounts must receive no student data. Do not publish the private deployment URL to students.

The GitHub page is a generic empty interface, not a password-protected server. No actual student records, emails, access token or API secret are committed. The Apps Script service independently checks email on each data request. The existing report receiver and spreadsheet contents are unchanged.

## Semantics
The dashboard reads only the four source tabs, not class rollups. Identical nonempty attempt IDs for the same student/class are merged. Rows suspected to be repeated based on identical scores, content and duration within ten minutes remain visible by default; the teacher can toggle the display filter. No source rows are deleted. Real repeated attempts without distinct metadata may be flagged; this is not proof of duplication. Percent scores and existing IELTS band values are separate. Students with no reported results are absent unless a roster is supplied. Local-only and unsynced attempts are not included.
