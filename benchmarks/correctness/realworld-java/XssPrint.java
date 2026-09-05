// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import java.io.PrintWriter;

public class XssPrint {
    public void renderHello(String name, PrintWriter out) {
        out.print("<div>hello, " + name + "</div>");
    }

    public void renderProfile(String bio, PrintWriter out) {
        out.println("<p>" + bio + "</p>");
    }

    public void renderError(String detail, PrintWriter out) {
        out.write("<span class=\"err\">" + detail + "</span>");
    }
}
