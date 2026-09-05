// PRIVACY Java plants.
import java.util.List;
import java.util.logging.Logger;

public class PrivacyCorr {
    static final Logger LOG = Logger.getLogger("app");

    void h(Request req, Writer out) throws Exception {
        LOG.info("req " + req);
        try {
            out.write("ok");
        } catch (Exception e) {
            out.write("error: " + e);
        }
        throw new IllegalStateException("query failed: " + req.rows);
    }

    void audit() {
        LOG.info("contact admin@example.com");
    }

    static class Request {
        String body;
        List<String> rows;
    }

    interface Writer {
        void write(String s) throws Exception;
    }
}
