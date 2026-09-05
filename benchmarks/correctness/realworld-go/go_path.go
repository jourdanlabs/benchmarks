// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
)

func serveDoc(w http.ResponseWriter, name string) error {
	f, err := os.Open("/data/docs/" + name)
	if err != nil {
		return err
	}
	defer f.Close()
	return nil
}

func saveUpload(name string, body io.Reader) error {
	f, err := os.Create("/data/uploads/" + name)
	if err != nil {
		return err
	}
	defer f.Close()
	_, err = io.Copy(f, body)
	return err
}

func readEnvConfig(env string) ([]byte, error) {
	return os.ReadFile("/etc/app/" + env + ".conf")
}

func storeReport(title string, data []byte) error {
	return os.WriteFile("/var/reports/"+title+".txt", data, 0644)
}

func openTenantDoc(base string, name string) (*os.File, error) {
	return os.Open(filepath.Join(base, name))
}

func openStaticDoc(name string) (*os.File, error) {
	return os.Open(filepath.Join("/data/docs", name))
}
