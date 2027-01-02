# Raycast compatibility benchmark

The cohort is pinned to [raycast/extensions at 27f6de4ba59c6c061ca24c142e2ed2e07b98f82b](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions).
The non-recursive extensions tree returned 4,012 directories with `truncated=false`.
The five groups cover developer utilities, design, network search, productivity
and platform integrations. Store links show the cumulative installation counts
observed during selection. 36 of 50 had at least 10,000 installs, 46 had at
least 1,000. The four smaller utilities cover file permissions, named colors,
color grids and a live Markdown API. Install counts are a proxy for popularity.
The Store does not supply per-command execution frequency here.

## Results on the pinned cohort

The tested revisions are v0.37.0 (`2804d13682c8612a840d6d8eddea92097c9bf46e`)
and this branch with the compatibility fixes. The same 50 directory names,
commands, arguments, queries, interaction rules and native subset were used.
Stages A to C count extensions. Stage A checks every command.
Each B and C result is for one chosen command.
The native column uses Node as the child of the compiled application harness.

| Host and client | A, strict | B, launch | C, interaction | D, native subset |
| --- | ---: | ---: | ---: | ---: |
| Xiaomi GPU WSL2, Node | 0 → 50 / 50 | 40 → 50 / 50 | 35 → 45 / 50 | GTK3 19 → 25 / 25 |
| Xiaomi GPU WSL2, Bun | Same installs | 40 → 50 / 50 | 35 → 45 / 50 | — |
| Mica, Node | 0 → 25 / 25 | 18 → 25 / 25 | 15 → 22 / 25 | AppKit 18 → 25 / 25 |
| Mica, Bun | Same installs | 17 → 25 / 25 | 14 → 22 / 25 | — |

**47 → 50 extensions bundled on WSL2** (210 → 245 commands). The original
installer omitted the installed package file for all 47 successful builds.
That single missing artifact explains the large difference between the
strict A result and the usable bundles. Mica bundled 23 → 25 in the subset.
The JS installers ran under Node. Both runtimes launched those bundles.

**45 of 45 eligible views passed the interaction check** on both runtimes
in WSL2. Three commands ended with no-view output and two stopped for
required preferences. They earned B only. Successful cycles included
23 → 26 searches, 19 → 23 selections, 6 → 6 text edits, 5 → 6 clipboard
copies and 30 → 39 command preference opens per runtime. Searches verify the
query round trip. Edits send input and check the next action can be used.
The interaction does not assert every search result or save a form. The six
copies ran extension actions against an in-memory clipboard. Preferences
exercise a host action. Submenus were exercised in the local bridge fixture.
Auth prompts, setup and service errors therefore contribute to the launch
and UI numbers. These results cannot establish 50 working provider workflows.

### Failure attribution

Counts in the first six rows partition the ten WSL2 launch blockers.
The remaining rows are independent checks, so their counts overlap.

| Before condition | Before → after failures | Observable change |
| --- | ---: | --- |
| Swift/Rust module resolution | 2 → 0 | Color Picker loads its menu and Kill Process uses its JS process list. Calling the native bindings still reports unavailable. |
| Runtime GraphQL imports absent from production dependencies | 1 → 0 | GitHub bundles all 25 commands using declared or locked packages. |
| React async root failed during OAuth | 4 → 0 | Linear, Slack, Jira and Spotify suspend behind native consent. GitHub reaches the same prompt after its install fix. |
| Missing command metadata API | 1 → 0 | Work Time Countdown updates the index and displays an inactive state outside working hours. |
| Missing snippet action | 1 → 0 | Unicode Symbols mounts. The bridge fixture checks the prefilled editor and verifies no automatic save. |
| Direct component calls | 1 → 0 | VS Code calls both List and List.EmptyView. The first candidate fixed only List and exposed the nested call. |
| Bundled installs missing package.json | 47 → 0 | Checked package name and every command against upstream. |
| Native section headers without selectable items | 2 → 0 per host | Checklist and World Clock now present valid empty lists. |
| Uncontrolled dropdown never reported its first value | 1 → 0 | Hacker News initially passed with no results. It now loads 30 stories and the query returned 26 in both clients. |
| Stale npm version metadata on Mica | 1 → 0 | Quick Notes originally failed with ETARGET for marked. A focused test verifies a script-disabled refresh retry. |
| Mica first-run startup/loading timeouts | 2 → 0 Node, 3 → 0 Bun | See replay below. Host contention can affect these checks. |

On Mica the first baseline timed out on Heroicons and MDN under Node,
and Cron Description, MDN and Checklist under Bun. A separate replay of
the **same primary command per installed extension** reached B 20 and C 17
on both runtimes. The table retains the first run. Timeout recovery is
not credited to an API change. GTK3 and AppKit both had the two header
failures above plus GitHub, Spotify, Unicode Symbols and VS Code. AppKit
also lacked Quick Notes.

### Per-extension results

A, B, C, surface and operations describe WSL2. Node and Bun agreed on the
pass flags in every row. D shows each platform separately.
✓ means pass, × means an executed check failed and – means blocked,
inapplicable or outside D. The number after the chosen command is the total
command count. **prefs** means opening the command's preferences action.
The first 12 rows are developer tools, 13–18 design, 19–28 network,
29–38 productivity and 39–50 integrations.

| # | Official directory | Store installs | Command (total) | A | B | C | D GTK3 | D AppKit | After surface | After operations | Evidence and limitations |
| ---: | --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | [json-format](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/json-format) | [113,388](https://www.raycast.com/destiner/json-format) | `index` (6) | ×→✓ | ✓→✓ | ✓→✓ | – | – | Form | edit, prefs | JSON clipboard and editable form |
| 2 | [jwt-decoder](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/jwt-decoder) | [20,364](https://www.raycast.com/gdsmith/jwt-decoder) | `jwt-view` (4) | ×→✓ | ✓→✓ | ✓→✓ | – | – | Detail | prefs | Detail with sample token |
| 3 | [base64](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/base64) | [46,577](https://www.raycast.com/DanielSinclair/base64) | `index` (3) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, copy | Clipboard text |
| 4 | [uuid-generator](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/uuid-generator) | [39,943](https://www.raycast.com/jmaeso/uuid-generator) | `generate` (9) | ×→✓ | ✓→✓ | –→– | ✓→✓ | ✓→✓ | no-view | – | Argument defaults and UUID HUD |
| 5 | [unix-timestamp](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/unix-timestamp) | [34,911](https://www.raycast.com/destiner/unix-timestamp) | `current-timestamp` (3) | ×→✓ | ✓→✓ | –→– | – | – | no-view | – | Clipboard HUD |
| 6 | [http-status-codes](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/http-status-codes) | [23,473](https://www.raycast.com/Alex_/http-status-codes) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | select, search, prefs | HTTP 404 |
| 7 | [cron-description](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/cron-description) | [4,463](https://www.raycast.com/niall-maloney/cron-description) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Form | edit, prefs | Editable expression |
| 8 | [chmod-lookup](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/chmod-lookup) | [45](https://www.raycast.com/taha_harradi/chmod-lookup) | `chmod` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Argument 755 |
| 9 | [lorem-ipsum](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/lorem-ipsum) | [123,417](https://www.raycast.com/AntonNiklasson/lorem-ipsum) | `paragraphs` (6) | ×→✓ | ✓→✓ | –→– | – | – | no-view | – | One paragraph, clipboard HUD |
| 10 | [password-generator](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/password-generator) | [47,780](https://www.raycast.com/joshuaiz/password-generator) | `generate-random-password` (3) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Form | edit, prefs | Editable length |
| 11 | [regex-tester](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/regex-tester) | [14,783](https://www.raycast.com/allenan/regex-tester) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Form | edit, prefs | Editable pattern |
| 12 | [json2ts](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/json2ts) | [4,937](https://www.raycast.com/gbarba/json2ts) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | Form | edit, prefs | Sample JSON input |
| 13 | [html-colors](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/html-colors) | [476](https://www.raycast.com/Synacek/html-colors) | `html-color` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | select, search, prefs | 156 initial rows |
| 14 | [random-color](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/random-color) | [301](https://www.raycast.com/srcrip/random-color) | `select-color` (2) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Grid | select, search, copy | 10 cells |
| 15 | [tailwindcss](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/tailwindcss) | [88,788](https://www.raycast.com/vimtor/tailwindcss) | `search-documentation` (4) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | select, search, copy | Documentation search |
| 16 | [lucide-icons](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/lucide-icons) | [10,118](https://www.raycast.com/Sn0wye/lucide-icons) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Grid | select, search, prefs | Icon search |
| 17 | [heroicons](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/heroicons) | [4,976](https://www.raycast.com/johndoe123789/heroicons) | `icons` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Grid | select, search, prefs | Icon search |
| 18 | [color-picker](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/color-picker) | [726,769](https://www.raycast.com/thomas/color-picker) | `menu-bar` (9) | ×→✓ | –→✓ | –→✓ | – | – | MenuBarExtra | select, prefs | Swift/Rust imports blocked build → menu only. Native eyedropper unavailable |
| 19 | [search-npm](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/search-npm) | [26,539](https://www.raycast.com/mrmartineau/search-npm) | `index` (2) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | search, select, prefs | Live package search |
| 20 | [search-mdn](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/search-mdn) | [22,008](https://www.raycast.com/krzysztofzuraw/search-mdn) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | search, select, copy | Documentation search |
| 21 | [hacker-news](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/hacker-news) | [26,111](https://www.raycast.com/thomas/hacker-news) | `frontpage` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, copy | Default topic never emitted → 30 stories |
| 22 | [wikipedia](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/wikipedia) | [51,221](https://www.raycast.com/vimtor/wikipedia) | `search-page` (4) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Moon argument and Earth query |
| 23 | [dictionary](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/dictionary) | [2,657](https://www.raycast.com/DrChai/dictionary) | `fromCmd` (2) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | search, select, prefs | Live lookup |
| 24 | [advice-slip](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/advice-slip) | [182](https://www.raycast.com/pernielsentikaer/advice-slip) | `get-advice` (1) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Detail | prefs | Live Markdown |
| 25 | [ip-geolocation](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/ip-geolocation) | [30,054](https://www.raycast.com/koinzhang/ip-geolocation) | `query-ip-geolocation` (4) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Public IP lookup |
| 26 | [whois](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/whois) | [7,555](https://www.raycast.com/zavbala/whois) | `whois` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | Detail | prefs | Registration detail for example.com |
| 27 | [dockerhub](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/dockerhub) | [7,161](https://www.raycast.com/k8scat/dockerhub) | `search-image` (5) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, copy | Image search |
| 28 | [urban-dictionary](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/urban-dictionary) | [6,249](https://www.raycast.com/pernielsentikaer/urban-dictionary) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Definition search |
| 29 | [checklist](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/checklist) | [1,493](https://www.raycast.com/zeekrey/checklist) | `show-checklists` (1) | ×→✓ | ✓→✓ | ✓→✓ | ×→✓ | ×→✓ | List | search, prefs | First-run empty state. Blank section removed |
| 30 | [pomodoro](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/pomodoro) | [124,289](https://www.raycast.com/asubbotin/pomodoro) | `pomodoro-menu-bar` (5) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | MenuBarExtra | select, prefs | Timer menu. No timer started |
| 31 | [world-clock](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/world-clock) | [10,108](https://www.raycast.com/koinzhang/world-clock) | `query-world-time` (3) | ×→✓ | ✓→✓ | ✓→✓ | ×→✓ | ×→✓ | List | search, select, prefs | Blank section removed. Tokyo search |
| 32 | [work-time-countdown](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/work-time-countdown) | [3,191](https://www.raycast.com/thomas/work-time-countdown) | `index` (1) | ×→✓ | ×→✓ | –→✓ | – | – | MenuBarExtra | prefs | Missing metadata API → inactive outside configured hours |
| 33 | [currency-exchange](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/currency-exchange) | [21,970](https://www.raycast.com/xeric/currency-exchange) | `index` (1) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | search, prefs | Handled invalid API key toast |
| 34 | [unicode-symbols](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/unicode-symbols) | [22,958](https://www.raycast.com/mmazzarolo/unicode-symbols) | `index` (1) | ×→✓ | ×→✓ | –→✓ | ×→✓ | ×→✓ | Grid | select, search, prefs | Missing snippet action → grid |
| 35 | [quick-notes](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/quick-notes) | [8,609](https://www.raycast.com/biknandy/quick-notes) | `create` (7) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ×→✓ | Form | edit, prefs | Editable note. Stale npm metadata on Mac recovered |
| 36 | [kill-process](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/kill-process) | [895,649](https://www.raycast.com/rolandleth/kill-process) | `index` (1) | ×→✓ | –→✓ | –→✓ | – | – | List | select, search, prefs | Swift import blocked build → Linux process list. No kill |
| 37 | [git-repos](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/git-repos) | [33,304](https://www.raycast.com/moored/git-repos) | `list` (3) | ×→✓ | ✓→✓ | –→– | ✓→✓ | ✓→✓ | Preferences | – | Required repoScanPath |
| 38 | [toggl-track](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/toggl-track) | [15,554](https://www.raycast.com/franzwilhelm/toggl-track) | `index` (9) | ×→✓ | ✓→✓ | –→– | ✓→✓ | ✓→✓ | Preferences | – | Required togglApiToken |
| 39 | [visual-studio-code-recent-projects](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/visual-studio-code-recent-projects) | [472,066](https://www.raycast.com/thomas/visual-studio-code) | `index` (7) | ×→✓ | ×→✓ | –→✓ | ×→✓ | ×→✓ | List | search, prefs | Non-callable List/EmptyView → empty projects |
| 40 | [brew](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/brew) | [330,085](https://www.raycast.com/nhojb/brew) | `installed` (12) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | List | search, prefs | Missing brew CLI, failure toast |
| 41 | [docker](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/docker) | [58,819](https://www.raycast.com/priithaamer/docker) | `container_list` (3) | ×→✓ | ✓→✓ | ✓→✓ | – | – | Detail | prefs | Disconnected test socket, error detail |
| 42 | [github](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/github) | [237,175](https://www.raycast.com/raycast/github) | `my-pull-requests` (25) | ×→✓ | –→✓ | –→✓ | ×→✓ | ×→✓ | Detail | prefs | Missing GraphQL imports → OAuth consent |
| 43 | [linear](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/linear) | [468,025](https://www.raycast.com/linear/linear) | `search-issues` (14) | ×→✓ | ×→✓ | –→✓ | – | – | Detail | prefs | React async component error → OAuth consent |
| 44 | [notion](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/notion) | [316,684](https://www.raycast.com/notion/notion) | `manage-connection` (6) | ×→✓ | ✓→✓ | ✓→✓ | ✓→✓ | ✓→✓ | Detail | prefs | No saved connection |
| 45 | [slack](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/slack) | [386,247](https://www.raycast.com/mommertf/slack) | `search` (9) | ×→✓ | ×→✓ | –→✓ | – | – | Detail | prefs | React async component error → OAuth consent |
| 46 | [jira](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/jira) | [75,345](https://www.raycast.com/raycast/jira) | `open-issues` (9) | ×→✓ | ×→✓ | –→✓ | – | – | Detail | prefs | React async component error → OAuth consent |
| 47 | [google-translate](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/google-translate) | [562,603](https://www.raycast.com/gebeto/translate) | `translate` (7) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | search, prefs | No rows within the interaction window |
| 48 | [weather](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/weather) | [48,253](https://www.raycast.com/tonka3000/weather) | `index` (2) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Location lookup |
| 49 | [spotify-player](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/spotify-player) | [558,557](https://www.raycast.com/mattisssa/spotify-player) | `search` (35) | ×→✓ | ×→✓ | –→✓ | ×→✓ | ×→✓ | Detail | prefs | React async component error → OAuth consent |
| 50 | [raycast-explorer](https://github.com/raycast/extensions/tree/27f6de4ba59c6c061ca24c142e2ed2e07b98f82b/extensions/raycast-explorer) | [52,303](https://www.raycast.com/raycast/raycast-explorer) | `explore-prompts` (5) | ×→✓ | ✓→✓ | ✓→✓ | – | – | List | select, search, prefs | Prompt catalog. No AI request |

The Google Translate run returned no rows inside the fixed cycle.
A separate six-second wait after the same `hello` search produced the
translation, pronunciation and Copy Translation action under Node and Bun.
This extra observation did not change the table. The shell excerpt below
shows how to repeat it. The test homes never contained a connected account.
The probes never approved a provider login, used paid AI or browser APIs,
queried a Docker daemon, ran a kill action or saved a snippet.
The five OAuth prompts still depend on provider acceptance of the loopback
redirect. Notion needs a connection, Git Repos a scan path and Toggl a token.
Currency Exchange, Brew, Docker and VS Code surfaced their own handled
configuration, service or missing-data errors. The menu-only Color Picker
case does not validate sampling a pixel. No Swift or Rust module ran.

## Size and regressions

All measurements are **bytes**, from the same per-host repository stage0
compiler and `raycast/main.ichor` target, before packaging. Only index refresh,
snippet handoff and tray cleanup changed in the compiled launcher. The
reconciler, JS compatibility and benchmark clients live outside the binary.

| Target | Host | 2804d13 | After | Change |
| --- | --- | ---: | ---: | ---: |
| macos-arm64 | Mica, confirmed on Mote | 1,387,943 | 1,387,943 | 0 |
| linux-x64 | Xiaomi GPU WSL2 | 1,366,208 | 1,366,208 | 0 |
| linux-arm64 | Xiaomi GPU WSL2 | 1,382,568 | 1,382,568 | 0 |
| windows-x64 | Xiaomi GPU WSL2, confirmed on Windows | 1,713,152 | 1,713,664 | +512 |
| wasm32 | Xiaomi GPU WSL2 | 235,834 | 235,834 | 0 |

* **Xiaomi GPU**, WSL2 `magpie-desktop`, Node 22.23.4, npm 10.9.9,
  Bun 1.4.2. Worker `npm test` passed 41/41 with no skips. GTK3 under
  Xvfb passed `raycast_ext_runtime_test` with both runtimes and
  `raycast_test`. Node ran the Wasm builds of `raycast_test` and
  `ichorui_test`, both returning `0n`. The launcher passed `WebAssembly.validate`.
  Linux ARM64 was cross-compiled only.
* **Mica**, macOS ARM64, Node 22.22.0, npm 10.9.4, Bun 1.4.2.
  The 25 real launches used the same cases as GTK3. Worker `npm test`
  passed 41/41 with no skips. The dev typings package requested Node
  22.22.2 or newer and npm warned about the installed version. The initial
  locked login keychain failed both OAuth persistence tests (16/18).
  The updated tests create, use and delete an unlocked temporary macOS
  keychain. Real utils hooks ran against HTTP, SQLite, subprocesses,
  LocalStorage, the native authorization UI and an AppleScript returning
  a constant. `codesign --verify --strict` passed on the launcher.
* **Mote**, macOS ARM64, final serial regression with a fresh HOME for
  each test. Passed `raycast_ext_runtime_test`, `raycast_test`,
  `clipboard_pro_test`, `themes_test`, `ichorui_updater_test` and `ichorui_test`.
  Clipboard persistence needs a file-backed database. On Mica the initial
  baseline attempt with `:memory:` failed and a fresh HOME with the default
  database passed. JXA returned 77 apps and Safari as the HTTPS handler
  on Mote. Strict code signature verification passed here too.
* **Xiaomi GPU**, Windows 11 Pro, sequentially after WSL2. Native builds
  and headless execution of `raycast_test.exe` (1,641,984 bytes) and
  `ichorcast.exe` (1,713,664 bytes) both returned `0x00000000`.
  No `0xC0000139`. External workers remain disabled on Windows and Wasm.

All final protocol workers exited with status zero. Each native case
checks child reaping. Process checks found no workers left from this
checkout. The successful native logs had no ReferenceError, TypeError,
SyntaxError or unhandled exception diagnostics. No manual Accessibility
approval, window move, live status-bar click, remote provider login, visual
comparison, DMG packaging or release was performed. AX and EWMH bounds
operations have isolated tests. The native UI checks run headlessly.

## Method

* **A** invokes `node installer.mjs install <local sparse checkout directory>`.
  Every command must appear in order in the seven-column index, have the
  expected mode, appear in the runtime manifest and have a nonempty CJS bundle
  that parses. The strict check additionally reads the installed
  `package.json` and compares its name and command definitions with upstream.
  A missing package file alone does not block testing an otherwise valid install.
* **B** runs one specified command per extension in a fresh home with each
  of Node and Bun, over the launcher's flat `--native` protocol. The client
  answers clipboard requests in memory, submits argument prompts and waits
  for a settled frame, a required preferences form or visible no-view output
  followed by completion. It detects worker error packets, exception diagnostics,
  timeouts, invalid records, nonzero exits and surviving process groups.
  A setup screen or a handled service error says nothing about successful
  provider access. Live responses and npm dependency resolution can change.
* **C** exercises search on lists and grids, selection where rows exist,
  text entry on editable forms, and a non-destructive action (submenu, copy,
  or opening command preferences). The latter only verifies the host action.
  No interaction credit is awarded for a no-view command, a required preference
  gate or a blocked launch. Logs record the actual operations in `cycle`.
* **D** runs one compiled native test process per listed case, through
  `app.build_app`, `ext.launch` and the app's tick handler. It checks the
  expected view and content, opens and closes the action panel and checks
  that the child has been reaped. The UUID case submits argument defaults and
  checks a success HUD instead. Headless AppKit does not exercise a visible
  status item or click through system dialogs.

## Reproduction

Run from the repository root on the verification host via the appropriate
runner. Keep `LAB` outside the source tree and use a new label per batch.
The baseline is reproduced with `62092ab1c167cd0e3caad79f247e69118bab77a2`
(the probe-only commit over v0.37.0) and the candidate with the next commit.
Use labels `before` and `mac-pre` on that first revision, then `final`
and `mac-post` on the second. Use a fresh LAB to repeat the experiment.
The CLI's `--native` client understands the subtitle refresh notification,
which the original worker never emitted. The checkout excludes upstream
marketing screenshots under `metadata/`.
The script checks the pinned HEAD and a clean tree before and after the run.
It never edits the checkout. Each label contains per-extension `result.json`
and optional npm logs, plus aggregate `batch.json` and `native.json`.
Inspect the rows even when the script exits nonzero.
Node and Bun use separate homes and share the installed bundles.
Only Work Time Countdown updated the shared subtitle index.
The exit code reflects the assertions, including the missing installed
package file in the baseline.

```sh
export LAB="$HOME/ichor-rc50-2804d13"
unset NODE_PATH
(cd raycast/ext_worker && npm ci --ignore-scripts --prefer-offline --no-audit --no-fund)
bench=raycast/ext_worker/compat_bench.mjs
# Fetch once per machine. Reuse the same checkout on the second revision.
node "$bench" fetch
mkdir -p build
case "$(uname)" in
  Darwin) target=macos-arm64 ;;
  Linux) target=linux-x64 ;;
esac
gzip -dc "bootstrap/ichor_stage0.$target.gz" > build/ichor
chmod +x build/ichor
./build/ichor build tests/raycast_ext_runtime_test.ichor -o build/ext_test
case "$target" in
  macos-arm64) targets=macos-arm64 ;;
  linux-x64) targets="linux-x64 linux-arm64 windows-x64 wasm32" ;;
esac
for t in $targets; do
  ./build/ichor build --target "$t" raycast/main.ichor -o "build/ichorcast-$t"
  wc -c "build/ichorcast-$t"
done
# Run each command separately, including native after a nonzero baseline.
# WSL2 via "$HOME/.local/bin/wsl-run" -C "$PWD" '<shell commands>'
JOBS=3 node "$bench" batch before
xvfb-run -a node "$bench" native before build/ext_test
JOBS=3 node "$bench" batch final
xvfb-run -a node "$bench" native final build/ext_test
# Mica via "$HOME/.local/bin/mica-run" -C "$PWD" /bin/bash -c '<shell commands>'
JOBS=1 node "$bench" subset mac-pre
node "$bench" native mac-pre build/ext_test
node "$bench" replay mac-pre
JOBS=1 node "$bench" subset mac-post
node "$bench" native mac-post build/ext_test
codesign --verify --strict build/ichorcast-macos-arm64
```

The WSL service interrupted several attempts with `Wsl/Service/E_UNEXPECTED`.
After the host recovered, `JOBS=3 node "$bench" resume before` or
`JOBS=3 node "$bench" resume final` retained completed rows including
failures and restarted only cases without a result. The initial baseline
kept 24 completed rows. A native run can be continued with the same
`native` command before the aggregate has been written. A new label is
required after code changes. Intermediate development runs were kept
separate. Neither the WSL distribution nor any other user's job was restarted.

Both Macs were checked before each verification with SSH, CPU load,
memory pressure, active processes and the Mica mount. Mica had capacity
for the serial extension subset. Mote had more headroom for the final
six headless regressions. The tests below use the same build setup as above.

```sh
# Worker tests on WSL2 and Mica
(cd raycast/ext_worker && npm test)

# Mote via "$HOME/.local/bin/mote-run" -C "$PWD" /bin/bash -c '<shell commands>'
unset ICHORCAST_DB
for src in raycast_ext_runtime_test raycast_test clipboard_pro_test themes_test ichorui_updater_test ichorui_test; do
  ./build/ichor build "tests/$src.ichor" -o "build/$src"
  HOME=$(mktemp -d) ICHORUI_HEADLESS=1 ICHORCAST_OFFLINE=1 ICHORCAST_LOCAL_TEST=1 "./build/$src"
done
codesign --verify --strict build/ichorcast-macos-arm64
node --input-type=module -e 'import {system} from "./raycast/ext_worker/system.mjs"; const apps=await system("getApplications"), app=await system("getDefaultApplication",{path:"https://example.com"}); console.log(apps.length,app.name); if(!apps.length||!app.name)process.exit(1)'

# WSL2
for runtime in node bun; do
  HOME=$(mktemp -d) ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1 ICHORCAST_OFFLINE=1 ICHORCAST_RUNTIME=$runtime ICHORCAST_LOCAL_TEST=1 timeout 90 xvfb-run -a ./build/ext_test
done
./build/ichor build tests/raycast_test.ichor -o build/raycast_test
HOME=$(mktemp -d) ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1 ICHORCAST_OFFLINE=1 timeout 90 xvfb-run -a ./build/raycast_test && echo "PASS raycast_test"
for test in raycast_test ichorui_test; do
  ./build/ichor build --target wasm32 tests/$test.ichor -o build/$test.wasm
  node -e 'WebAssembly.instantiate(require("fs").readFileSync(process.argv[1])).then(({instance})=>{const rc=instance.exports.main();console.log(process.argv[1],rc);if(rc!==0n)process.exitCode=1})' "build/$test.wasm"
done
node -e 'if(!WebAssembly.validate(require("fs").readFileSync("build/ichorcast-wasm32")))process.exit(1); console.log("valid Wasm32 launcher")'
# Extra diagnostic for the asynchronous Translate response, outside A–D
for runtime in node bun; do
  home=$(mktemp -d)
  mkdir "$home/.ichorcast"
  ln -s "$LAB/final/google-translate/.ichorcast/raycast-extensions" "$home/.ichorcast/raycast-extensions"
  echo "$runtime: diagnostic delay"
  { sleep 1; printf 'Q\t0\thello\n'; sleep 6; } | env -i PATH="$PATH" HOME="$home" TMPDIR="$home" LANG=en_US.UTF-8 ICHORUI_HEADLESS=1 ICHORCAST_HOME="$home/.ichorcast" "$runtime" "$PWD/raycast/ext_worker/worker.mjs" translate translate dark --native >"$LAB/translate-$runtime.log"
  grep -q 'Copy Translation' "$LAB/translate-$runtime.log" && echo "PASS longer response";cut -c1-140 "$LAB/translate-$runtime.log" |tail -3
done
```

Windows ran last via `"$HOME/.local/bin/win-run" -C "$PWD"` with this
PowerShell script.

```powershell
Get-CimInstance Win32_OperatingSystem | Format-List Caption,FreePhysicalMemory
$ErrorActionPreference="Stop"
New-Item -ItemType Directory -Force build | Out-Null
$inputFile=[IO.File]::OpenRead("$PWD\bootstrap\ichor_stage0.windows-x64.gz")
$gzip=New-Object IO.Compression.GzipStream($inputFile,[IO.Compression.CompressionMode]::Decompress)
$out=[IO.File]::Create("$PWD\build\ichor.exe")
try { $gzip.CopyTo($out) } finally { $out.Dispose(); $gzip.Dispose(); $inputFile.Dispose() }
$env:HOME=Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -ItemType Directory $env:HOME | Out-Null
$env:USERPROFILE=$env:HOME
$env:ICHORUI_HEADLESS='1'
$env:ICHORCAST_DB=':memory:'
foreach($name in @("raycast_test","ichorcast")){
  $src=if($name -eq "ichorcast"){"raycast/main.ichor"}else{"tests/raycast_test.ichor"}
  & .\build\ichor.exe build --target windows-x64 $src -o "build/$name.exe"
  if($LASTEXITCODE){exit $LASTEXITCODE}
  Get-Item "build/$name.exe" | Select-Object Name,Length
  $p=Start-Process -FilePath "$PWD\build\$name.exe" -PassThru
  if(!$p.WaitForExit(25000)){ $p.Kill();throw "Timeout $name" }
  Write-Output ("$name exit 0x{0:X8}" -f $p.ExitCode)
  if($p.ExitCode -ne 0) { throw "Failed $name" }
}
```

---

# Historical validation before v0.37.0

The following archived results cover earlier builds, budgets, upstream
revisions and much smaller samples. They are retained for reference only.

## Launcher size gate

All five uncompressed `raycast/main.ichor` builds passed. Sizes are bytes
before packaging. The test column is a separate build from the same checkout.
Each baseline and candidate pair used the same repository stage0 executable
for that host. No compiler changes or post-processing were involved.

| Target | Host | 67d3616 | 427a74a | Now | Δ vs 67d3616 | Δ % | Limit | tests/raycast_test |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| macos-arm64 | Mica | 1041015 | 1206215 | 1041095 | +80 | +0.008% | 1075000 | 1057615 |
| linux-x64 | WSL2 | 1073312 | 1270712 | 1040800 | -32512 | -3.029% | 1110000 | 970336 |
| linux-arm64 | WSL2 | 1052808 | 1184672 | 987528 | -65280 | -6.201% | 1090000 | 986696 |
| windows-x64 | WSL2 | 1254400 | 1484800 | 1191424 | -62976 | -5.020% | 1290000 | 1133568 |
| wasm32 | WSL2 | 162162 | 166761 | 162535 | +373 | +0.230% | 163000 | 167856 |

The macOS launcher is 0.993 MiB. React, Node, Bun and the installer live
outside the executable. The worker projects the tree into display records.
The desktop code still handles the nonblocking pipes, native controls,
AppKit drawing, key handling and status menus. Using the target intrinsic
at IchorUI dispatch sites lets stage0 omit code from other platforms.

### Baseline and routing

The baseline was exported to a temporary directory without switching
branches. Both Macs were checked before each macOS verification. The last
check showed Mica at load 16.16 on 12 cores with 84% memory free and
`/Volumes/thinkplus` mounted. Mote had load 30.49 on 18 cores with 81%
memory free and browser jobs running. Mica ran the focused headless checks.
Xiaomi GPU had 29 GiB available and 95% CPU idle in the WSL2 sample.

```sh
ssh -o ConnectTimeout=5 xiaomi-gpu wsl -d magpie-desktop -u yeton -- bash -s <<'CHECK'
uptime;free -h; vmstat 1 2 | tail -1; ps -eo pcpu,comm --sort=-pcpu | head -7
CHECK
for m in mote mica; do (ssh -o ConnectTimeout=4 "$m" 'hostname; sysctl -n hw.ncpu vm.loadavg; memory_pressure -Q; ps -axo pcpu,comm | sort -rn | head -5; ps -axo pid,pcpu,comm | grep -Ei "playwright|\.test$|ichor|xcodebuild|swift-build|cargo|go$|npm" | cut -c1-100 | head -6; node -v; bun -v; ls -ld /Volumes/thinkplus' ) & done; wait
dir=$(mktemp -d /private/tmp/ichorcast-main.XXXXXXXX)
git archive 67d3616 | tar -xf - -C "$dir"
"$HOME/.local/bin/mica-run" -C "$dir" /bin/bash -c "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1
export HOME=$(mktemp -d)
./build/ichor build --target macos-arm64 raycast/main.ichor -o build/main; wc -c build/main
RUN
)"
"$HOME/.local/bin/wsl-run" -C "$dir" "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.linux-x64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1
export HOME=$HOME/ichorcast-branch2-e2e; mkdir -p "$HOME"
for t in linux-x64 linux-arm64 windows-x64 wasm32; do
  ./build/ichor build --target "$t" raycast/main.ichor -o build/main-"$t"
  wc -c build/main-"$t"
done
RUN
)"
```

## Installer and official bundles

Xiaomi GPU, Ubuntu WSL2 `magpie-desktop`, Node `v22.23.4`, npm `10.9.9`,
Bun `1.4.2`. The installer work used the following runner from the worktree
root. The project test runs use a separate verification copy on the same host.

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD/raycast/ext_worker" '
  export HOME=$HOME/ichorcast-branch2-e2e
  node installer.mjs search "checklist"
  for ext in checklist html-colors random-color uuid-generator advice-slip
  do
    node installer.mjs install "$ext"
  done
  bun installer.mjs search "random color"
'
```

The GitHub directory index contained 4,012 extensions. Online searches
returned `Checklist` by `zeekrey` and `Random Color` by `srcrip`. On first
use the installer bootstrapped 10 runtime packages. Each of these five
unmodified extensions was fetched from
[raycast/extensions at b3aa1be](https://github.com/raycast/extensions/tree/b3aa1be1cb5ab2fa6734f91521dcc62c016f5899/extensions).

```jsonl
{"jsonrpc":"2.0","method":"installed","params":{"name":"checklist","title":"Checklist","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"html-colors","title":"HTML Colors","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"random-color","title":"Random Color","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"uuid-generator","title":"UUID Generator","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"advice-slip","title":"Advice Slip","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
```

A separate Node check read all five manifests, asserted that each icon
existed, opened all 14 command bundles, verified the external
`require("@raycast/api")` and checked that no bare `require("@raycast/utils")`
remained. A fetch to `https://api.adviceslip.com/advice` returned HTTP 200
and a JSON slip with ID 185.

| Extension | React | Bundles | Sample command | Bundle length in JS string units |
| --- | ---: | ---: | --- | ---: |
| checklist | 18 | 1 | show-checklists | 724115 |
| html-colors | 19 | 1 | html-color | 675454 |
| random-color | 19 | 2 | select-color | 3522 |
| uuid-generator | 19 | 9 | generate | 5685 |
| advice-slip | 19 | 1 | get-advice | 581663 |

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD/raycast/ext_worker" '
  export HOME=$HOME/ichorcast-branch2-e2e
  npm ci --omit=dev --ignore-scripts --prefer-offline --no-audit --no-fund &&
    node --test installer.test.mjs
'
```

```text
ok 1 - offline fallback and cached Store index work without network
ok 2 - compile local TSX, preserve metadata, reject traversal, retain a working release on failure
ok 3 - import an already compiled Raycast config directory with Bun
# tests 3
# pass 3
# fail 0
```

A second isolated check used a fresh copy of the installer and set `PATH`
to a temporary directory containing only the Bun executable. Running
`bun installer.mjs install "$temp/app"` against a local TSX extension using
`@raycast/utils` bootstrapped Bun dependencies, produced `greet.cjs` (8,786
bytes) and returned `installed` for `bun-example`.

An independent WSL2 smoke run copied the same five installs into a temporary
`ICHORCAST_HOME` and spawned each command with both `node worker.mjs` and
`bun worker.mjs`. A Node JSON-RPC harness supplied an in-memory clipboard,
checked the messages below and closed stdin after each command. Both runtimes
passed. This check exercised the Worker separately from the native bridge.

| Command | Observed messages and assertions |
| --- | --- |
| `random-color select-color` | Grid with 10 items and 3 dropdown options, selection and copy |
| `uuid-generator generate` and `viewHistory` | Optional arguments, UUID copy, HUD, done, same UUID in a new process |
| `checklist show-checklists` | List to Form at depth 2, add task, edit two fields, submit, List at depth 1, title persisted on restart |
| `html-colors html-color` | 156 items, search for `darkgreen`, one result, Show Details, copy `#006400`, success toast |
| `advice-slip get-advice` | Detail transitioned from loading to nonempty advice |

## React worker and API tests

The portable suite ran in its own verification directory on Xiaomi GPU
WSL2 `magpie-desktop`, Node `v22.23.4` and Bun `1.4.2`. The runner's source
copy was kept separate from the installer's and native test directories.
The following commands reproduce the suite using a clean dependency install.

```sh
mkdir -p /private/tmp/ichorcast-b2-worker
cp -R raycast/ext_worker/fixtures /private/tmp/ichorcast-b2-worker/
cp raycast/ext_worker/*.{mjs,cjs,json} raycast/ext_worker/.npmrc /private/tmp/ichorcast-b2-worker/
"$HOME/.local/bin/wsl-run" -C /private/tmp/ichorcast-b2-worker '
  set -e
  dir="$HOME/runs/ichorcast-b2-worker-sdk"
  mkdir -p "$dir"
  cp -R * .npmrc "$dir/"
  cd "$dir"
  npm ci --ignore-scripts --prefer-offline --no-audit --no-fund
  npm test
  ps -eo pid,comm,args | grep -E "(node|bun) .*(worker[.]mjs|commands[.]jsx)" | grep -v grep || true
'
```

`node --test worker.test.mjs` passed all eight initial cases. After adding
SQLite and image checks, the complete `npm test` run also included all three
installer tests. The post-test process check returned no matching workers.

```text
ok 4 - Icon enum and native rendering tokens cover the installed official API
ok 5 - LRU capacity, subscriptions and extension isolation
ok 6 - remote image hosts require opt-in, with deduplication and local paths
ok 7 - node React 18 / real utils hooks, slots, navigation, form, menu
ok 8 - node React 19 / real utils hooks, slots, navigation, form, menu
ok 9 - node no-view / prefs, RPC, toast, OAuth loopback, restart
ok 10 - node utils 2 useSQL reads a real SQLite database
ok 11 - bun React 18 / real utils hooks, slots, navigation, form, menu
ok 12 - bun React 19 / real utils hooks, slots, navigation, form, menu
ok 13 - bun no-view / prefs, RPC, toast, OAuth loopback, restart
ok 14 - bun utils 2 useSQL reads a real SQLite database
# tests 14
# pass 14
# fail 0
# duration_ms 3850.532055
```

The fixture bundles the upstream `@raycast/utils` 1.19.1 or 2.3.3 with
esbuild and runs each runtime as a separate process. Checks cover context,
state, effects, refs, memoization, reducers, callbacks, search and selection,
dropdowns, metadata, submenus, push/pop and form submission across three
navigation levels. The hooks include `usePromise`, `useCachedPromise`,
`useCachedState`, `useFetch` against a local HTTP server, `useExec` with a
real subprocess, `useForm` and `useSQL` against a temporary SQLite database.
Node emitted its experimental SQLite warning.

The test client answers clipboard, selection, applications, alerts and
browser-open RPC calls. OAuth tests use a real loopback server, reject an
incorrect state, accept the test code, check encrypted owner-only token
files and reload tokens, LocalStorage and Cache after a process restart.
The test does not log into a provider or exercise macOS Keychain. The image
test uses an injected HTTP response to check the hostname allowlist, omitted
credentials, disabled redirects, deduplication and a local image file.

## Final verification with the flat protocol

### macOS arm64 on Mica

```sh
"$HOME/.local/bin/mica-run" -C "$PWD" /bin/bash -c "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1
export HOME=$(mktemp -d)
for src in raycast/main tests/ichorui_test tests/raycast_test tests/raycast_ext_runtime_test; do
file=build/${src##*/}
./build/ichor build --target macos-arm64 "$src.ichor" -o "$file"; wc -c "$file"; done
test "$(wc -c < build/main)" -le 1075000
./build/ichorui_test; echo IchorUI-PASS
./build/raycast_test; echo Raycast-PASS
(cd raycast/ext_worker && npm ci --omit=dev --ignore-scripts --no-audit --prefer-offline --no-fund)
ICHORCAST_OFFLINE=1 ICHORCAST_LOCAL_TEST=1 ./build/raycast_ext_runtime_test; echo Ext-PASS
node --input-type=module -e 'import {system} from "./raycast/ext_worker/system.mjs";const apps=await system("getApplications");const app=await system("getDefaultApplication",{path:"https://example.com"}); console.log("apps",apps.length,"default URL handler",app.name);if(!apps.length||!app.name)process.exit(1)'
RUN
)"
```

```text
 1041095 build/main
  363739 build/ichorui_test
 1057615 build/raycast_test
 1057659 build/raycast_ext_runtime_test
IchorUI-PASS
Raycast-PASS
npm warn EBADENGINE Unsupported engine {
npm warn EBADENGINE   package: '@raycast/api@2.18.1',
npm warn EBADENGINE   required: { node: '>=22.22.2' },
npm warn EBADENGINE   current: { node: 'v22.22.0', npm: '10.9.4' }
npm warn EBADENGINE }

added 10 packages in 268ms
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
Ext-PASS
apps 74 default URL handler Safari
```

Mica used Node 22.22.0 and npm 10.9.4. The development-only API typings
require a later Node patch. The ten runtime dependencies installed, the
headless tests passed and the read-only JXA queries returned 74 applications
and Safari. The development suite ran on Node 22.23.4 on Xiaomi GPU.

### GTK3, Node, Bun, WebAssembly and five official extensions on Xiaomi GPU

The native tests used the five original, unmodified installs described
above. Each run used an isolated HOME and an isolated Xvfb display.
Excluding the generated command indexes when copying the installs forced
the new launcher to migrate the old manifests. The tests dispatch IchorUI
events and drive the same 16 ms handler used by the app. They verify the
positions of multiple form rows and send a multiline value with a tab,
a backslash and a UTF-8 character through both pipes.

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD" "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.linux-x64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHORUI_HEADLESS=1
export HOME=$HOME/ichorcast-branch2-e2e; mkdir -p "$HOME"
set -eu
vmstat 1 2 | tail -1
for target in linux-x64 linux-arm64 windows-x64 wasm32; do
  for src in raycast/main tests/raycast_test; do
    file="build/${src##*/}-$target"
    ./build/ichor build --target "$target" "$src.ichor" -o "$file"
    wc -c "$file"
    if [ "$src" = raycast/main ]; then
      case "$target" in
        linux-x64) cap=1110000 ;;
        linux-arm64) cap=1090000 ;;
        windows-x64) cap=1290000 ;;
        wasm32) cap=163000 ;;
      esac
      test "$(wc -c < "$file")" -le "$cap"
    fi
  done
done
./build/ichor build ui/web_pack.ichor -o build/ichorui_pack
./build/ichorui_pack raycast/main.ichor build/raycast.wasm build/raycast.html IchorCast
node -e "const fs=require('node:fs'); for (const p of ['build/raycast.wasm','build/raycast_test-wasm32']) { const b=fs.readFileSync(p); if(!WebAssembly.validate(b)) throw Error(p); console.log('validated',p); }"
./build/ichor build tests/ichorui_test.ichor -o build/ichorui_test
xvfb-run -a ./build/ichorui_test && echo IchorUI-PASS
xvfb-run -a ./build/raycast_test-linux-x64 && echo Raycast-PASS
./build/ichor build tests/raycast_ext_runtime_test.ichor -o build/ext_test
(cd raycast/ext_worker && npm ci --ignore-scripts --prefer-offline --no-fund --no-audit && npm test)
src=$HOME/.ichorcast
for runtime in node bun; do
echo "Testing native bridge with $runtime"
export ICHORCAST_RUNTIME=$runtime
temp=$(mktemp -d)
HOME=$temp ICHORCAST_LOCAL_TEST=1 ICHORCAST_OFFLINE=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
official=$(mktemp -d)
mkdir -p "$official/.ichorcast"
(cd "$src" && tar --exclude=commands.tsv -cf - raycast-extensions) | (cd "$official/.ichorcast" && tar -xf -)
HOME=$official ICHORCAST_OFFICIAL_TEST=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
done
if ps -eo pid,ppid,stat,comm,args | grep -E "(node|bun) .*(worker[.]mjs|commands[.]jsx)" | grep -v grep; then exit 1; fi
echo "PASS no worker processes left"
export HOME=/home/yeton
node -e 'const fs=require("fs"); WebAssembly.instantiate(fs.readFileSync("build/raycast_test-wasm32")).then(({instance})=>{const rc=instance.exports.main();console.log("Wasm test return",rc);if(Number(rc)) process.exitCode=1;});'
node -e 'const fs=require("fs"); (async()=>{const {chromium}=require("playwright");const browser=await chromium.launch({headless:true});try{const p=await browser.newPage();p.setDefaultTimeout(6000);p.on("pageerror",console.error);await p.route("**/*",route=>{const url=route.request().url();if(url.endsWith("raycast.html")||url.endsWith("raycast.wasm")) return route.fulfill({path:"build/"+url.split("/").pop(),contentType:url.endsWith(".wasm")?"application/wasm":"text/html"});return route.abort()});await p.goto("http://localhost/raycast.html");const input=p.locator("input:visible").first();await input.fill("World Clock");await p.getByText("World Clock", {exact:true}).first().waitFor();await input.press("Enter");await p.getByText("Tokyo",{exact:true}).first().waitFor();console.log("PASS Chromium packaged wasm search World Clock -> Tokyo");}finally{await browser.close()}})()'
./build/ichor build --target wasm32 tests/ichorui_test.ichor -o build/ichorui_test-wasm32
node -e 'const fs=require("fs"); WebAssembly.instantiate(fs.readFileSync("build/ichorui_test-wasm32")).then(({instance})=>{const rc=instance.exports.main();console.log("Wasm IchorUI test return",rc);if(Number(rc)) process.exitCode=1;});'
RUN
)"
```

Selected output from the successful run follows.

```text
1040800 build/main-linux-x64
970336 build/raycast_test-linux-x64
987528 build/main-linux-arm64
986696 build/raycast_test-linux-arm64
1191424 build/main-windows-x64
1133568 build/raycast_test-windows-x64
162535 build/main-wasm32
167856 build/raycast_test-wasm32
packed IchorUI Web app: build/raycast.wasm + build/raycast.html
validated build/raycast.wasm
validated build/raycast_test-wasm32
IchorUI-PASS
Raycast-PASS
# tests 18
# pass 18
# fail 0
# skipped 0
# duration_ms 3725.751563
Testing native bridge with node
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
PASS asynchronous command index migration
checklist/show-checklists
checklist/show-checklists
PASS List → Form → ESC → Form → add task → submit → List → restart: IchorCast QA, 1 task
html-colors/html-color
156
Color copied to clipboard · #006400
PASS search darkgreen → Show Details → metadata → Copy HEX #006400
random-color/select-color
random
#f99bf3
random-color/select-color
PASS Grid, 3 dropdown options, storeValue after restart, selection, clipboard
uuid-generator/generate
a1cc2030-bee3-4aea-85aa-64cc0e72a853
uuid-generator/viewHistory
PASS arguments → no-view → clipboard → LocalStorage history
advice-slip/get-advice
# Why wait until valentines day for a romantic gesture?
PASS @raycast/utils useFetch → live Advice Slip Detail
PASS official extensions, all child processes reaped
Testing native bridge with bun
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
PASS asynchronous command index migration
checklist/show-checklists
checklist/show-checklists
PASS List → Form → ESC → Form → add task → submit → List → restart: IchorCast QA, 1 task
html-colors/html-color
156
Color copied to clipboard · #006400
PASS search darkgreen → Show Details → metadata → Copy HEX #006400
random-color/select-color
random
#a6e0a4
random-color/select-color
PASS Grid, 3 dropdown options, storeValue after restart, selection, clipboard
uuid-generator/generate
65a8221c-87e8-46d9-b993-223b478b846c
uuid-generator/viewHistory
PASS arguments → no-view → clipboard → LocalStorage history
advice-slip/get-advice
# Some of life's best lessons are learnt at the worst times.
PASS @raycast/utils useFetch → live Advice Slip Detail
PASS official extensions, all child processes reaped
PASS no worker processes left
Wasm test return 0n
PASS Chromium packaged wasm search World Clock -> Tokyo
Wasm IchorUI test return 0n
```

The process search found no remaining workers. The tests also assert that
each PID is no longer waitable after shutdown. WSL logged a display escape
warning. Runtime warnings concerned experimental SQLite, punycode and
url.parse. Random Color describes its random option as coming soon, so the
test checks the stored selection and clipboard value without assuming a
palette change.

## Coverage limits

The five official packages exercise six distinct commands from the 14 built
bundles. The other commands and the rest of the catalog were not exercised.
macOS ran the local Store fixture with simulated events and no visible
windows. The tests check submitted date and file values, menu actions and
the rendered IchorUI model. They do not click through AppKit pickers, the system
status menu, Finder, Accessibility permissions, trash or confirmation dialogs.
OAuth used a loopback callback with test credentials. No external provider
login or macOS Keychain operation was performed. Windows and WebAssembly
disable external workers. Linux ARM64 and Windows need on-device checks.
