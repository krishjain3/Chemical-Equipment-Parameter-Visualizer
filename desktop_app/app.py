import sys
import requests
from PyQt5.QtWidgets import (
    QApplication, QWidget, QPushButton,
    QLabel, QFileDialog, QVBoxLayout, QTextEdit
)
from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure


class DesktopApp(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Chemical Equipment Parameter Visualizer")
        self.setGeometry(200, 200, 800, 800)

        self.label = QLabel("Upload CSV file")
        self.result_label = QLabel("")

        self.upload_btn = QPushButton("Upload CSV")
        self.upload_btn.clicked.connect(self.upload_csv)

        self.history_btn = QPushButton("Show Upload History")
        self.history_btn.clicked.connect(self.load_history)

        # Text area for history
        self.history_box = QTextEdit()
        self.history_box.setReadOnly(True)

        # Matplotlib Figure
        self.figure = Figure(figsize=(6, 6))
        self.canvas = FigureCanvas(self.figure)

        layout = QVBoxLayout()
        layout.addWidget(self.label)
        layout.addWidget(self.upload_btn)
        layout.addWidget(self.history_btn)
        layout.addWidget(self.result_label)
        layout.addWidget(self.canvas)
        layout.addWidget(QLabel("Upload History (Last 5):"))
        layout.addWidget(self.history_box)

        self.setLayout(layout)

    def upload_csv(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV File", "", "CSV Files (*.csv)"
        )

        if not file_path:
            return

        files = {'file': open(file_path, 'rb')}
        response = requests.post(
            "http://127.0.0.1:8000/api/upload/",
            files=files
        )

        if response.status_code != 200:
            self.result_label.setText("Upload failed")
            return

        data = response.json()

        self.result_label.setText(
            f"Total Equipment: {data['total_equipment']}\n"
            f"Avg Flowrate: {data['avg_flowrate']}\n"
            f"Avg Pressure: {data['avg_pressure']}\n"
            f"Avg Temperature: {data['avg_temperature']}"
        )

        self.plot_charts(data)
        self.load_history()  # auto-refresh history

    def plot_charts(self, data):
        self.figure.clear()

        # Pie chart
        ax1 = self.figure.add_subplot(211)
        types = list(data['type_distribution'].keys())
        counts = list(data['type_distribution'].values())
        ax1.pie(counts, labels=types, autopct='%1.1f%%')
        ax1.set_title("Equipment Type Distribution")

        # Bar chart
        ax2 = self.figure.add_subplot(212)
        params = ['Flowrate', 'Pressure', 'Temperature']
        values = [
            data['avg_flowrate'],
            data['avg_pressure'],
            data['avg_temperature']
        ]
        ax2.bar(params, values)
        ax2.set_title("Average Equipment Parameters")

        self.canvas.draw()

    def load_history(self):
        try:
            response = requests.get(
                "http://127.0.0.1:8000/api/history/"
            )
            data = response.json()

            history_text = ""
            for item in data:
                history_text += (
                    f"File: {item['file_name']}\n"
                    f"Uploaded At: {item['uploaded_at']}\n"
                    f"Total Equipment: {item['total_equipment']}\n"
                    f"Avg Flowrate: {item['avg_flowrate']}\n"
                    f"Avg Pressure: {item['avg_pressure']}\n"
                    f"Avg Temperature: {item['avg_temperature']}\n"
                    "-----------------------------\n"
                )

            self.history_box.setText(history_text)

        except Exception as e:
            self.history_box.setText("Failed to load history")


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = DesktopApp()
    window.show()
    sys.exit(app.exec_())
