# Activate leaderboard
The GitHub UI is ready. The live Progress endpoint uses an external Apps Script project whose deployed source is not in this repository. Do NOT replace its existing doGet or doPost with Code.gs.
1. Add LeaderboardAddon.gs to that existing project.
2. Insert the mode=leaderboard dispatch from the file header into existing doGet, before default handling.
3. Verify existing studentStats returns JSON without callback and uses TEST_RESULTS roster (extend roster source if necessary).
4. Run scLeaderboardSetup_ once; approve pseudonymous score publication and set script property SC_LEADERBOARD_ENABLED=true only when authorized. Exclude TEST class; class membership and band may still be identifying in small classes.
5. Deploy a new version of the existing web app; test with synthetic records and verify no raw names or histories appear. If institutional access control is needed, add real authentication before enabling.
6. For large cohorts replace internal per-student calls with a batch summary function or scheduled cache; current implementation fails closed on incomplete data.
