// COST Java plants.
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

public class CostCorr {
    HttpClient http = HttpClient.newHttpClient();

    void fetchAll(List<String> ids) throws Exception {
        for (String id : ids) {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.example.com/users/" + id)).build();
            HttpResponse<String> r = http.send(req, HttpResponse.BodyHandlers.ofString());
            save(r.body());
        }
    }

    void listAll(Store store) {
        List<String> rows = store.list();
        for (String row : rows) {
            handle(row);
        }
    }

    void poll(String url) throws Exception {
        while (true) {
            HttpRequest req = HttpRequest.newBuilder().uri(URI.create(url)).build();
            HttpResponse<String> r = http.send(req, HttpResponse.BodyHandlers.ofString());
            cache(url, r.body());
        }
    }

    void walk(Node node) {
        for (Node child : node.children) {
            walk(child);
        }
    }

    void save(String s) {}
    void handle(String s) {}
    void cache(String url, String body) {}

    interface Store {
        List<String> list();
    }

    static class Node {
        List<Node> children;
    }
}
