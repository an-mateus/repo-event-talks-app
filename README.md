# Event Talks App

A minimal web application that showcases upcoming talks and events. The project is built with **Python** and uses a simple Flask server to serve static assets and dynamic pages.

## Features

- Displays a list of upcoming talks (stored in `news.txt`).
- Simple HTML templates under `templates/`.
- Static assets (CSS, images) in the `static/` folder.
- Easy to extend with additional routes or a database.

## Prerequisites

- Python 3.9+ (tested on 3.11)
- `pip` for installing dependencies

## Quick start (local development)

```bash
# Clone the repo (if you don't have it locally)
git clone https://github.com/an-mateus/repo-event-talks-app.git
cd repo-event-talks-app

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

The server will start on `http://127.0.0.1:5000/`. Open that URL in a browser to see the talks list.

## Project structure

```
.
├─ .git/                # Git metadata
├─ .gitignore           # Ignored files
├─ app.py               # Flask application entry point
├─ news.txt             # Sample data for talks/events
├─ requirements.txt     # Python dependencies
├─ static/              # CSS, images, JS files
└─ templates/           # Jinja2 HTML templates
```

## Contributing

Feel free to open issues or submit pull requests. Please keep the following in mind:
- Follow the existing code style (PEP 8). You can run `flake8` locally to check.
- Update `README.md` when adding new features.
- Add tests for any new logic (future work).

## License

This project is licensed under the MIT License – see the `LICENSE` file for details.
