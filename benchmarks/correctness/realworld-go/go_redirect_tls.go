// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"crypto/tls"
	"net/http"
)

func goLogin(w http.ResponseWriter, r *http.Request) {
	dest := r.FormValue("next")
	http.Redirect(w, r, dest, http.StatusFound)
}

func goLegacy(w http.ResponseWriter, r *http.Request, dest string) {
	http.Redirect(w, r, dest, http.StatusMovedPermanently)
}

func goShortLink(w http.ResponseWriter, r *http.Request) {
	http.Redirect(w, r, r.URL.Query().Get("u"), http.StatusTemporaryRedirect)
}

func insecureClient() *http.Client {
	tr := &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}
	return &http.Client{Transport: tr}
}
