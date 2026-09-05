// Package govuln — real-world Go vulnerability excerpts, stdlib only.
// Benchmark corpus: each function is one defect site.
package govuln

import (
	"context"
	"database/sql"
	"fmt"
	"net/http"
)

func userOrders(db *sql.DB, r *http.Request) error {
	id := r.FormValue("id")
	rows, err := db.Query("SELECT * FROM orders WHERE id = '" + id + "'")
	if err != nil {
		return err
	}
	defer rows.Close()
	return nil
}

func deleteUser(db *sql.DB, name string) error {
	_, err := db.Exec("DELETE FROM users WHERE name = '" + name + "'")
	return err
}

func updateStatus(db *sql.DB, id string, status string) error {
	q := fmt.Sprintf("UPDATE orders SET status = '%s' WHERE id = %s", status, id)
	_, err := db.Exec(q)
	return err
}

func insertAudit(db *sql.DB, actor string, action string) error {
	_, err := db.Exec(fmt.Sprintf("INSERT INTO audit(actor, action) VALUES ('%s', '%s')", actor, action))
	return err
}

func searchItems(db *sql.DB, term string) error {
	rows, err := db.QueryContext(context.Background(), "SELECT * FROM items WHERE name LIKE '%"+term+"%'")
	if err != nil {
		return err
	}
	defer rows.Close()
	return nil
}
