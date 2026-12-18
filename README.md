Compact Controls Add-on v1.0.0 — Test report
Result: 59 of 59 checks passed. Node.js syntax validation also passed.
Scope and limitations
This report covers the new companion UI enhancement, not an audit of the
complete original userscript. Tests ran in Chromium 144.0.7559.96
using a local synthetic page. The preferences controls and CSS variable names
were based on retrievable source sections. Row marking, saved configuration,
settings-modal contents and browser storage were test doubles.

The managed browser blocked navigation, including localhost. The fixture was
rendered using Playwright set_content; reload/persistence and cross-tab
storage events were simulated. These checks do not establish native-storage
persistence or extension-manager integration on a real installation.

Not tested: logged-in Torn, every Torn list layout, the complete original
account/API flows, Tampermonkey install/update handling, GreasyFork publishing,
real iPad browsers or WebKit. No universal reliability guarantee is made.
Layout measurement
At the fixture's original 20px Arial font, the original panel was
685 × 164 CSS pixels. The compact panel was 342.5 × 171 CSS pixels:
52.13% of the original area. The width was halved, but the height was not;
controls were kept readable and usable. At 320, 375, 768 and 1024px viewport
widths, the panel stayed within its available horizontal space in the tests.

The screenshot preview-panel.png is a browser-rendered test fixture,
not a live Torn screenshot.
Automated checks
No.	Check	Result
1	All nine opacity steps, 20–100 in 10-point increments	PASS
2	Default 100% retains the existing row colour	PASS
3	Original input nodes and settings button are retained	PASS
4	Opacity dropdown immediately follows Background control	PASS
5	20% paints the intended background alpha	PASS
6	30% paints the intended background alpha	PASS
7	40% paints the intended background alpha	PASS
8	50% paints the intended background alpha	PASS
9	60% paints the intended background alpha	PASS
10	70% paints the intended background alpha	PASS
11	80% paints the intended background alpha	PASS
12	90% paints the intended background alpha	PASS
13	Table row/cells do not stack two translucent coats	PASS
14	Names and icons remain fully opaque	PASS
15	Original text colour remains unchanged	PASS
16	Account, colours and page controls are not rewritten by opacity	PASS
17	Nested marked name has no duplicate background tint	PASS
18	Forum post body remains untouched while marked link is tinted	PASS
19	Unmarked players remain unchanged	PASS
20	Original background picker still saves and changes tint immediately	PASS
21	Original text picker still saves and applies colour	PASS
22	Existing settings button retains its original click callback	PASS
23	Existing settings overlay can close normally	PASS
24	No extra network requests while settings/opacity change	PASS
25	Tip points only to supplied author profile, in a protected new tab	PASS
26	New code has no payment form or network API call	PASS
27	Panel retains original font at full size	PASS
28	Compact panel occupies approximately half the fixture area	PASS
29	Controls retain at least 24×24 CSS-pixel targets	PASS
30	Opacity control is keyboard focusable	PASS
31	Keyboard can leave opacity and move to next field	PASS
32	Saved opacity survives simulated page reinitialisation	PASS
33	Newly marked rows inherit opacity without a rescan	PASS
34	Recycled/unmarked row loses tint automatically	PASS
35	Rebuilt preferences panel is enhanced once	PASS
36	Duplicate executions create no extra UI or stylesheet	PASS
37	Unrelated chat updates do not trigger repeated CSS rewrites	PASS
38	Returning to 100% restores original row/cell backgrounds	PASS
39	Panel has no horizontal overflow at 320px with long account name	PASS
40	Panel has no horizontal overflow at 375px with long account name	PASS
41	Panel has no horizontal overflow at 768px with long account name	PASS
42	Panel has no horizontal overflow at 1024px with long account name	PASS
43	Storage-event handler synchronises the control (simulated event)	PASS
44	Invalid saved opacity '0' safely defaults to 100%	PASS
45	Invalid saved opacity '19' safely defaults to 100%	PASS
46	Invalid saved opacity '110' safely defaults to 100%	PASS
47	Invalid saved opacity '25' safely defaults to 100%	PASS
48	Invalid saved opacity 'NaN' safely defaults to 100%	PASS
49	Invalid saved opacity 'undefined' safely defaults to 100%	PASS
50	Invalid saved opacity 'false' safely defaults to 100%	PASS
51	Invalid saved opacity '' safely defaults to 100%	PASS
52	Invalid saved opacity '-20' safely defaults to 100%	PASS
53	Invalid saved opacity '20.5' safely defaults to 100%	PASS
54	With base absent, add-on creates no replacement panel	PASS
55	Add-on works when original script initialises later	PASS
56	Blocked storage still allows live opacity changes	PASS
57	Blocked storage reports non-persistence rather than claiming a save	PASS
58	Blocked storage produces no uncaught errors	PASS
59	No uncaught errors in main compatibility tests	PASS
Reproduction
The test harness requires Python, Playwright and a local Chromium binary.
The executable used here is /usr/bin/chromium. Run:
node --check Torn-Highlight-Compact-Controls-Add-on-v1.0.0.user.js
python tests/test_controls.py
The script reads compact-controls.body.js for testing. That file contains
only the enhancement body and is not the standalone installation file.
The .user.js file includes the required userscript metadata.
