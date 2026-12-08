"""Activate metadata after confirming the requested GitHub Pages namespace."""
from pathlib import Path

BASE = "https://saidsamedkarabulut.github.io/"


def main():
    for file, suffix in (("index.html", ""), ("resume.html", "resume.html")):
        path = Path(file)
        html = path.read_text(encoding="utf-8")
        if 'rel="canonical"' in html:
            continue
        url = BASE + suffix
        metadata = (
            f'  <link rel="canonical" href="{url}">\n'
            f'  <meta property="og:url" content="{url}">\n'
            f'  <meta property="og:image" content="{BASE}assets/social-preview.png">\n'
            '  <meta property="og:image:alt" content="SaSaKara’s illustrated green-hooded mascot">\n'
        )
        path.write_text(html.replace("</head>", metadata + "</head>"), encoding="utf-8")

    Path("robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
    entries = "\n".join(f"  <url><loc>{BASE}{suffix}</loc></url>" for suffix in ("", "resume.html"))
    Path("sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}\n</urlset>\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
