/* ==========================================================================
   Continuity Learning — Resource Library catalogue
   --------------------------------------------------------------------------
   ONLY list files that are really uploaded. The library automatically shows
   a friendly "coming soon" panel for any grade / subject / type filter that
   has no files yet, so you never need placeholder PDFs.

   HOW TO ADD A NEW PDF
   1. Put the PDF in /files/<grade>/<subject>/ (lowercase, hyphens, no spaces),
      e.g. files/grade-12/physical-sciences/worksheets-all-topics.pdf
   2. Add one line below with the fields listed here.
   3. Run:  node scripts/check-site.js

   Fields:
     id        : unique, e.g. "g12-physical-sciences-ws-all-topics"
     title     : shown on the card
     grade     : "1" ... "12" or "University"
     subject   : e.g. "Mathematics", "Physical Sciences", "Life Sciences"
     type      : "Textbook" | "Question Paper" | "Memorandum" | "Worksheet" | "Study Notes"
     year      : edition / exam year (number)
     session   : "November" | "June" (question papers only, optional)
     paper     : "P1" | "P2" (question papers only, optional)
     file      : path inside /files
     pages     : page count
     size      : file size in bytes (shown so learners can manage data)
     memo      : id of the matching memorandum (optional)
     paperOf   : id of the matching worksheet / question paper (memos only)
     featuredBook : true to show in the "Complete Textbooks" shelf
     description  : short blurb (textbooks)
   ========================================================================== */
window.CL_RESOURCES = [
  {"id":"book-g12-physical-sciences-complete","title":"Continuity Physical Sciences Grade 12 — Complete Edition","grade":"12","subject":"Physical Sciences","type":"Textbook","year":2026,"pages":378,"size":25119998,"featuredBook":true,"file":"grade-12/physical-sciences/continuity-physical-sciences-g12-complete.pdf","description":"Comprehensive CAPS & NSC Grade 12 Physics and Chemistry textbook: first-principles theory, worked examples, data sheets and exam-style drills.","colors":["#0F2A4D","#1F6E4A"]},
  {"id":"book-g12-mathematics-complete","title":"Continuity Mathematics Grade 12 — Complete Edition","grade":"12","subject":"Mathematics","type":"Textbook","year":2026,"pages":751,"size":26528799,"featuredBook":true,"file":"grade-12/mathematics/continuity-mathematics-g12-complete.pdf","description":"Complete CAPS & NSC Grade 12 Mathematics textbook covering Paper 1 & Paper 2: Algebra, Sequences, Functions, Calculus, Trigonometry and Euclidean Geometry.","colors":["#163A65","#0A1C36"]},
  {"id":"book-g11-mathematics-complete","title":"Continuity Mathematics Grade 11 — Complete Edition","grade":"11","subject":"Mathematics","type":"Textbook","year":2026,"pages":572,"size":25327309,"featuredBook":true,"file":"grade-11/mathematics/continuity-mathematics-g11-complete.pdf","description":"Complete CAPS Grade 11 Mathematics textbook with first-principles theory, worked examples and topic exercises.","colors":["#163A65","#0A1C36"]},
  {"id":"book-g10-mathematics-complete","title":"Continuity Mathematics Grade 10 — Complete Edition","grade":"10","subject":"Mathematics","type":"Textbook","year":2026,"pages":538,"size":22838711,"featuredBook":true,"file":"grade-10/mathematics/continuity-mathematics-g10-complete.pdf","description":"Complete CAPS Grade 10 Mathematics textbook building strong FET foundations in algebra, functions, trigonometry and geometry.","colors":["#163A65","#0A1C36"]},
  {"id":"book-g9-mathematics-complete","title":"Continuity Mathematics Grade 9 — Complete Edition","grade":"9","subject":"Mathematics","type":"Textbook","year":2026,"pages":524,"size":18350622,"featuredBook":true,"file":"grade-9/mathematics/continuity-mathematics-g9-complete.pdf","description":"Complete CAPS Grade 9 Mathematics textbook preparing learners for FET Mathematics.","colors":["#163A65","#0A1C36"]},
  {"id":"book-g8-mathematics-complete","title":"Continuity Mathematics Grade 8 — Complete Edition","grade":"8","subject":"Mathematics","type":"Textbook","year":2026,"pages":570,"size":18550783,"featuredBook":true,"file":"grade-8/mathematics/continuity-mathematics-g8-complete.pdf","description":"Complete CAPS Grade 8 Mathematics textbook bridging Senior Phase arithmetic to algebra and geometry.","colors":["#163A65","#0A1C36"]},
  {"id":"book-g7-mathematics-complete","title":"Continuity Mathematics Grade 7 — Complete Edition","grade":"7","subject":"Mathematics","type":"Textbook","year":2026,"pages":493,"size":16524497,"featuredBook":true,"file":"grade-7/mathematics/continuity-mathematics-g7-complete.pdf","description":"Complete CAPS Grade 7 Mathematics textbook covering whole numbers, integers, fractions, geometry and early algebra.","colors":["#163A65","#0A1C36"]},
  {"id":"g12-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"12","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-12/mathematics/worksheets-all-topics.pdf","pages":45,"size":7990803,"memo":"g12-mathematics-memo-all-topics"},
  {"id":"g12-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"12","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-12/mathematics/memoranda-all-topics.pdf","pages":66,"size":8521932,"paperOf":"g12-mathematics-ws-all-topics"},
  {"id":"g11-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"11","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-11/mathematics/worksheets-all-topics.pdf","pages":52,"size":8719734,"memo":"g11-mathematics-memo-all-topics"},
  {"id":"g11-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"11","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-11/mathematics/memoranda-all-topics.pdf","pages":88,"size":10554510,"paperOf":"g11-mathematics-ws-all-topics"},
  {"id":"g10-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"10","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-10/mathematics/worksheets-all-topics.pdf","pages":54,"size":9585951,"memo":"g10-mathematics-memo-all-topics"},
  {"id":"g10-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"10","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-10/mathematics/memoranda-all-topics.pdf","pages":88,"size":11324006,"paperOf":"g10-mathematics-ws-all-topics"},
  {"id":"g9-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"9","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-9/mathematics/worksheets-all-topics.pdf","pages":69,"size":12113654,"memo":"g9-mathematics-memo-all-topics"},
  {"id":"g9-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"9","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-9/mathematics/memoranda-all-topics.pdf","pages":77,"size":12002534,"paperOf":"g9-mathematics-ws-all-topics"},
  {"id":"g8-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"8","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-8/mathematics/worksheets-all-topics.pdf","pages":69,"size":12095390,"memo":"g8-mathematics-memo-all-topics"},
  {"id":"g8-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"8","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-8/mathematics/memoranda-all-topics.pdf","pages":78,"size":12000143,"paperOf":"g8-mathematics-ws-all-topics"},
  {"id":"g7-mathematics-ws-all-topics","title":"Mathematics — All Topic Worksheets","grade":"7","subject":"Mathematics","type":"Worksheet","year":2026,"topic":"All Topics","file":"grade-7/mathematics/worksheets-all-topics.pdf","pages":64,"size":11289609,"memo":"g7-mathematics-memo-all-topics"},
  {"id":"g7-mathematics-memo-all-topics","title":"Mathematics — All Topic Memoranda","grade":"7","subject":"Mathematics","type":"Memorandum","year":2026,"topic":"All Topics","file":"grade-7/mathematics/memoranda-all-topics.pdf","pages":71,"size":11199996,"paperOf":"g7-mathematics-ws-all-topics"},
  {"id":"g7-mathematics-lesson-slides-preview","title":"Mathematics — All Lesson Slides (Preview)","grade":"7","subject":"Mathematics","type":"Study Notes","year":2026,"topic":"All Topics","file":"grade-7/mathematics/lesson-slides-all-topics-preview.pdf","pages":228,"size":26232075}
];
