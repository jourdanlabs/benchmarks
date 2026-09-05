// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.SAXParserFactory;
import org.xml.sax.helpers.DefaultHandler;

public class XxeParse {
    public void parseUpload(String xml) throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
        dbf.newDocumentBuilder().parse(
            new java.io.ByteArrayInputStream(xml.getBytes()));
    }

    public void parseOrder(String xml) throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
        dbf.newDocumentBuilder().parse(
            new org.xml.sax.InputSource(new java.io.StringReader(xml)));
    }

    public void saxUpload(String xml) throws Exception {
        SAXParserFactory spf = SAXParserFactory.newInstance();
        spf.newSAXParser().parse(
            new java.io.ByteArrayInputStream(xml.getBytes()), new DefaultHandler());
    }

    public void uriUpload(String xmlUri) throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
        dbf.newDocumentBuilder().parse(xmlUri);
    }
}
