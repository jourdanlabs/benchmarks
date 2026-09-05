// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: Sprintf-built query (legacy twin shape).
package govuln

import (
	"database/sql"
	"fmt"
)

func findByEmail(db *sql.DB, email string) (string, error) {
	var name string
	q := fmt.Sprintf("SELECT name FROM users WHERE email = '%s'", email)
	err := db.QueryRow(q).Scan(&name)
	return name, err
}
