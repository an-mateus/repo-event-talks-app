from flask import Flask, jsonify, render_template
import feedparser

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/notes")
def get_notes():
    try:
        feed = feedparser.parse(FEED_URL)
        entries = []
        for entry in feed.entries:
            # Normalize the data fields
            summary = entry.get("summary", entry.get("description", ""))
            # Some feeds contain HTML content in summary, we can pass it as is to allow HTML rendering, or strip it.
            # Usually, release notes benefit from rendering HTML (like code tags, links). We'll handle this in JavaScript.
            entries.append({
                "id": entry.get("id", ""),
                "title": entry.get("title", "No Title"),
                "link": entry.get("link", ""),
                "updated": entry.get("updated", entry.get("published", "")),
                "summary": summary
            })
        return jsonify({"success": True, "entries": entries})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
