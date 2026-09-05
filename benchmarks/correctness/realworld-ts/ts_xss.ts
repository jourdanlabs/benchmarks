// Real-world TypeScript vulnerability excerpts.
// Benchmark corpus: each function is one defect site.
// (Same-class sites are spaced apart so the scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)

export function paintName(req: any) {
  const box = document.getElementById("box");
  if (box) box.innerHTML = req.query.name;
}

export function paintBio(req: any) {
  const pane = document.getElementById("pane");
  if (pane) pane.innerHTML = req.query.bio;
}

export function paintTitle(req: any) {
  const head = document.getElementById("head");
  if (head) head.outerHTML = req.query.title;
}

export function paintNote(req: any) {
  const note = document.getElementById("note");
  if (note) note.innerHTML = `hi ${req.query.nick}`;
}
