# lab-full

The full version of Gridiron Lab (football), Hardwood Lab (basketball, `hoops/`) and Pitch Lab (soccer, `soccer/`).
Plain HTML, CSS and JavaScript. Open `index.html` to play.

Access codes are checked against the owner's Google Sheet (`sheetlock.js`, settings at the top).
`owner-tools/` holds the script that goes in that Sheet. It is not part of the game download.

The career Neighborhood (football's `hood.js` and the files after it) also runs in Hardwood Lab and Pitch Lab: `townlink.js`
opens `town/index.html` in a frame over the game and passes your career back and forth (`town/t-shim.js` stands in for the
football parts the Neighborhood uses, `town/t-port.js` does the basketball and soccer gear).

Street basketball and street soccer in the Neighborhood run on the real game engines: `realstreet.js` opens
`hoops/street.html` (a 2 on 2 on the Hardwood Lab court) or `soccer/street.html` (a 5 a side on the Pitch Lab pitch) in a
frame over the map, sends your ratings and the crew, and takes the score back. Those two pages are copies of `hoops/index.html`
and `soccer/index.html` without the menus and the town link, plus `h-street.js` / `s-street.js` (nothing on them is ever
saved). If the scripts in either index page change, change them in its `street.html` too. If a street page cannot load,
the old top-down game (`smini.js`) opens instead.
