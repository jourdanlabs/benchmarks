// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"context"
	"net/http"
	"os"
	"os/exec"
)

// runSysCheck shells out through sh -c with operator tooling input.
func runSysCheck(tool string, target string) error {
	c := exec.Command("/bin/sh", "-c", tool+" "+target)
	return c.Run()
}

// runUserTool executes the operator-configured helper binary.
func runUserTool(target string) error {
	name := os.Getenv("USER_TOOL")
	c := exec.Command(name, "-target", target)
	return c.Run()
}

// convertDoc runs the configured converter over an uploaded document.
func convertDoc(converter string, doc string) error {
	c := exec.Command(converter, doc)
	return c.Run()
}

// restartService restarts a service through the shell with a timeout.
func restartService(svc string) error {
	c := exec.CommandContext(context.Background(), "sh", "-c", "systemctl restart "+svc)
	return c.Run()
}

// cloneRepo clones a repo with a caller-chosen git binary and branch.
func cloneRepo(gitBin string, url string, r *http.Request) error {
	ref := r.FormValue("ref")
	c := exec.Command(gitBin, "clone", "--branch", ref, url)
	return c.Run()
}
