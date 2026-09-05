// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Each method is one defect site. Package-free default package for javac ease.
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class SqlConcat {
    public ResultSet userOrders(Statement stmt, String id) throws Exception {
        return stmt.executeQuery("SELECT * FROM orders WHERE id = '" + id + "'");
    }

    public int deleteUser(Statement stmt, String name) throws Exception {
        return stmt.executeUpdate("DELETE FROM users WHERE name = '" + name + "'");
    }

    public int updateStatus(Statement stmt, String id, String status) throws Exception {
        return stmt.executeUpdate("UPDATE orders SET status = '" + status + "' WHERE id = " + id);
    }

    public ResultSet findByEmail(Statement stmt, String email) throws Exception {
        String q = String.format("SELECT name FROM users WHERE email = '%s'", email);
        return stmt.executeQuery(q);
    }

    public ResultSet searchItems(Statement stmt, String term) throws Exception {
        return stmt.executeQuery("SELECT * FROM items WHERE name LIKE '%" + term + "%'");
    }

    public int insertAudit(Connection db, String actor, String action) throws Exception {
        Statement stmt = db.createStatement();
        return stmt.executeUpdate("INSERT INTO audit(actor, action) VALUES ('" + actor + "', '" + action + "')");
    }
}
