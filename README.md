# lab-full

The full version of Gridiron Lab (football), Hardwood Lab (basketball, `hoops/`) and Pitch Lab (soccer, `soccer/`).
Plain HTML, CSS and JavaScript. Open `index.html` to play.

Access codes are checked against the owner's Google Sheet (`sheetlock.js`, settings at the top).
`owner-tools/` holds the script that goes in that Sheet. It is not part of the game download.

The career Neighborhood (football's `hood.js` and the files after it) also runs in Hardwood Lab and Pitch Lab: `townlink.js`
opens `town/index.html` in a frame over the game and passes your career back and forth (`town/t-shim.js` stands in for the
football parts the Neighborhood uses, `town/t-port.js` does the basketball and soccer gear).
