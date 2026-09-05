// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"net/http"
	"text/template"
)

func renderHello(w http.ResponseWriter, name string) error {
	t, err := template.New("hello").Parse("hello, " + name)
	if err != nil {
		return err
	}
	return t.Execute(w, nil)
}

func renderProfile(tpl string, w http.ResponseWriter) error {
	t, err := template.New("profile").Parse(tpl)
	if err != nil {
		return err
	}
	return t.Execute(w, nil)
}
