// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"html/template"
	"net/http"
)

func renderAdmin(name string, w http.ResponseWriter) error {
	t, err := template.New("admin").Parse(name)
	if err != nil {
		return err
	}
	return t.Execute(w, nil)
}

func mustRender(layout string) *template.Template {
	return template.Must(template.New("layout").Parse(layout))
}
