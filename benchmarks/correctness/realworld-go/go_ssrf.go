// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
// (Same-type sites are spaced >5 lines apart so the +-5 scorer attributes
// each finding to its own defect — no cross-claiming between neighbors.)
package govuln

import (
	"net"
	"net/http"
	"strings"
)

func fetchAvatar(avatarURL string) error {
	resp, err := http.Get(avatarURL)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}

func fetchWithClient(client *http.Client, targetUrl string) error {
	resp, err := client.Get(targetUrl)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}

func postWebhook(url string, payload string) error {
	_, err := http.Post(url, "application/json", strings.NewReader(payload))
	return err
}

func dialBackend(addr string) error {
	conn, err := net.Dial("tcp", addr)
	if err != nil {
		return err
	}
	return conn.Close()
}

func buildGetRequest(targetUrl string) error {
	req, err := http.NewRequest("GET", targetUrl, nil)
	if err != nil {
		return err
	}
	_ = req
	return nil
}

func buildPostRequest(target string) error {
	req, err := http.NewRequest("POST", target, strings.NewReader("{}"))
	if err != nil {
		return err
	}
	_ = req
	return nil
}
