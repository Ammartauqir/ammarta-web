"""Rebuild both public PDFs manually with Python 3 and reportlab==4.4.10.

Review the two language versions against src/data/portfolio.js and AboutPage.jsx
before publishing. This script never opens the private application CVs.
"""

from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas


OUT = Path(__file__).resolve().parents[1] / "public" / "cv"
NAME = "Muhammad Ammar Tauqir"
SITE = "https://www.ammarta.com"
WIDTH, HEIGHT = A4
LEFT, RIGHT = 41, WIDTH - 41
REGULAR, BOLD = "Helvetica", "Helvetica-Bold"

# Pair translated copy for each role so edits can be reviewed together.
EXPERIENCE = [
    ("e.solutions GmbH",
     ("Nov 2024 - present", "Software Engineer",
      "Develop embedded infotainment software and contribute to a generator that turns JSON specifications into C++ state machines. Automate software builds and releases with Jenkins."),
     ("Nov. 2024 - heute", "Softwareentwickler",
      "Entwicklung von Infotainmentsoftware und Mitarbeit an einem Generator für C++-Zustandsautomaten aus JSON-Spezifikationen. Aufbau von Jenkins-Pipelines für Builds und Releases.")),
    ("e.solutions GmbH",
     ("Nov 2022 - Nov 2024", "Software Test Engineer",
      "Co-developed a system test tool and reworked test automation for CI/CD. Set up scheduled system, integration and regression tests in Jenkins."),
     ("Nov. 2022 - Nov. 2024", "Softwaretestingenieur",
      "Mitentwicklung eines Systemtestwerkzeugs und Integration der Testautomatisierung in CI/CD. Einrichtung regelmäßiger System-, Integrations- und Regressionstests in Jenkins.")),
    ("ALTEN GmbH",
     ("Nov 2021 - Nov 2022", "Engineering Consultant",
      "Developed and tested embedded software for an automotive infotainment gateway\nwhile on assignment at e.solutions."),
     ("Nov. 2021 - Nov. 2022", "Engineering Consultant",
      "Entwicklung und Test von Embedded-Software für ein Infotainment-Gateway im Fahrzeug.\nProjekteinsatz bei e.solutions über ALTEN GmbH.")),
    ("Continental ADAS",
     ("Nov 2020 - Aug 2021", "Internship and master’s thesis",
      "Trained a 3D U-Net to classify LiDAR points into 18 road scene categories. Compared segmentation performance across datasets and evaluated changes to the model."),
     ("Nov. 2020 - Aug. 2021", "Praktikum und Masterarbeit",
      "Training eines 3D U-Net zur semantischen Segmentierung von LiDAR-Punktwolken in 18 Klassen. Vergleich der Ergebnisse über mehrere Datensätze und Auswertung von Modelländerungen.")),
    ("TU Dortmund",
     ("Started Mar 2019 · past role", "Research Assistant",
      "Developed Python software at the FLW InnovationLab to synchronize images from at least three cameras and triangulate 3D object positions in logistics halls."),
     ("Beginn März 2019 · beendet", "Forschungsassistenz",
      "Entwicklung von Python-Software am FLW InnovationLab zur Synchronisation von Bildern aus mindestens drei Kameras und zur 3D-Ortung von Objekten in Logistikhallen durch Triangulation.")),
    ("AVIACELL Technologies",
     ("Aug 2017 - Oct 2018", "Embedded Systems Engineer",
      "Implemented camera-based vehicle speed estimation and lane departure warnings in C/C++. Worked with embedded controllers and CAN simulation."),
     ("Aug. 2017 - Okt. 2018", "Embedded-Entwickler",
      "Implementierung einer kamerabasierten Geschwindigkeitsschätzung und eines Spurverlassenswarners in C/C++. Arbeit mit Embedded-Controllern und CAN-Simulation.")),
]


def build(de):
    def tr(en, german):
        return german if de else en

    doc = Canvas(None, pagesize=A4, invariant=True, pageCompression=1, lang=tr("en", "de"))
    title = tr("CV", "Lebenslauf")
    doc.setTitle(f"{NAME} | {title}")
    doc.setAuthor(NAME)
    doc.setCreator("ammarta.com")
    doc.setSubject(tr("Software engineering", "Softwareentwicklung"))
    doc.setDateFormatter(lambda *_: "D:20261225")

    def line(y, text, x=LEFT, size=10.6, font=REGULAR, gray=.16, end=RIGHT):
        if x + stringWidth(text, font, size) > end + .01:
            raise ValueError(f"Line too long: {text}")
        doc.setFillGray(gray)
        doc.setFont(font, size)
        doc.drawString(x, HEIGHT - y, text)

    def rule(y, start=LEFT, end=RIGHT, gray=.73):
        doc.setStrokeGray(gray)
        doc.setLineWidth(.65)
        doc.line(start, HEIGHT - y, end, HEIGHT - y)

    def heading(y, text):
        line(y, text, size=9.8, font=BOLD, gray=.05)
        rule(y - 3, start=LEFT + stringWidth(text, BOLD, 9.8) + 12)

    def entry(y, role, place, date, detail=None):
        date_x = RIGHT - stringWidth(date, REGULAR, 9.5)
        line(y, role, size=11.4, font=BOLD, gray=.04)
        line(y, place, LEFT + stringWidth(role, BOLD, 11.4) + 10, 10.6, end=date_x - 8)
        line(y, date, date_x, 9.5, gray=.32)
        if detail:
            lines = simpleSplit(detail, REGULAR, 10.6, RIGHT - LEFT)
            if len(lines) > 2:
                raise ValueError(f"Entry too long: {role}")
            for index, text in enumerate(lines):
                line(y + 17 + 14 * index, text)

    line(48, tr("CURRICULUM VITAE", "LEBENSLAUF"), size=9.5, font=BOLD)
    version = tr("December 2026", "Dezember 2026")
    line(48, version, RIGHT - stringWidth(version, REGULAR, 9.5), 9.5, gray=.32)
    line(87, NAME, size=31, font=BOLD, gray=.04)
    line(110, tr("Software Engineer   /   Ingolstadt, Germany",
                 "Softwareentwickler   /   Ingolstadt, Deutschland"), size=14)
    line(129, tr("Embedded software, test automation and developer tools for automotive systems",
                 "Embedded-Software, Testautomatisierung und Entwicklerwerkzeuge für Fahrzeugsysteme"))

    heading(166, tr("EXPERIENCE", "BERUFSERFAHRUNG"))
    for i, (company, en, german) in enumerate(EXPERIENCE):
        date, role, detail = tr(en, german)
        entry(191 + 60 * i, role, company, date, detail)

    heading(562, tr("EDUCATION", "STUDIUM"))
    entry(587, "M.Sc. Automation & Robotics", "TU Dortmund",
          tr("Oct 2018 - Aug 2021", "Okt. 2018 - Aug. 2021"))
    entry(610, tr("B.Sc. Electrical Engineering", "B.Sc. Elektrotechnik"),
          "University of the Punjab", tr("2012 - 2016 academic session", "Studienjahrgang 2012 - 2016"))

    heading(652, tr("TOOLS AND LANGUAGES", "TECHNOLOGIEN UND SPRACHEN"))
    rows = [
        (tr("Professional tools", "Beruflich genutzt"), "Python, C++, Bash, Groovy, Jenkins, Docker, Linux"),
        (tr("Technical background", "Weitere Kenntnisse"), "C, Git, OpenCV, PyTorch, LiDAR, ROS, CAN"),
        (tr("Languages", "Sprachen"),
         tr("English (business fluent), German (certified B1), Urdu (native)",
            "Englisch (verhandlungssicher), Deutsch (B1-Zertifikat), Urdu (Muttersprache)")),
    ]
    for i, (label, text) in enumerate(rows):
        line(677 + i * 22, label, size=10.6, font=BOLD, end=LEFT + 118)
        line(677 + i * 22, text, LEFT + 125)

    rule(764, gray=.22)
    for x, label, path in [(LEFT, "Portfolio", ""), (LEFT + 159, tr("Projects", "Projekte"), "/projects"),
                           (LEFT + 348, tr("Contact", "Kontakt"), "/contact")]:
        line(785, label, x, 9.5, BOLD)
        url = "ammarta.com" + path
        line(801, url, x, 10.5)
        end = x + stringWidth(url, REGULAR, 10.5)
        rule(804, x, end, gray=.45)
        doc.linkURL(SITE + (path or "/"), (x, HEIGHT - 805, end, HEIGHT - 775))

    # Keep Git text transport lossless without moving PDF cross-reference offsets.
    pdf = doc.getpdfdata().replace(b"%\x93\x8c\x8b\x9e", b"%****", 1)
    if not pdf.isascii() or b"\r" in pdf or b"\0" in pdf:
        raise ValueError("PDF is not safe for text transport")
    (OUT / f"Ammar-Tauqir-{title}-{tr('EN', 'DE')}.pdf").write_bytes(pdf)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    build(False)
    build(True)
