# Chemical Equipment Parameter Visualizer

**Hybrid Web and Desktop Application**

The **Chemical Equipment Parameter Visualizer** is a hybrid application built to analyze and visualize chemical equipment data from CSV files. It supports both a **web-based interface** and a **desktop application**, powered by a **shared Django REST API backend**.
This project was developed as part of an **Intern Screening Task**, focusing on clean architecture, data analytics, and cross-platform usability.

---

## Project Summary

The application enables users to:

* Upload CSV files containing chemical equipment parameters
* Perform data analysis using Pandas
* Visualize key metrics through charts
* Maintain a history of the last five uploaded datasets
* Generate structured PDF reports
* Access the system through:

  * A React-based Web Application
  * A PyQt5-based Desktop Application

Both clients consume the same backend API, ensuring consistency and scalability.

---

## Technology Stack

**Frontend (Web):** React.js, Chart.js
**Frontend (Desktop):** PyQt5, Matplotlib
**Backend:** Django, Django REST Framework
**Data Processing:** Pandas
**Database:** SQLite
**Report Generation:** ReportLab
**Version Control:** Git, GitHub

---

## Key Features

**CSV Upload and Validation**
Supports structured CSV files with equipment name, type, flowrate, pressure, and temperature.

**Data Analytics**

* Total equipment count
* Average flowrate, pressure, and temperature
* Equipment type distribution

**Data Visualization**

* Bar charts for average parameters
* Pie charts for equipment type distribution
* Implemented separately for web and desktop environments

**Upload History Management**

* Stores and displays the last five uploaded datasets

**PDF Report Generation**

* Summary analysis report
* Detailed equipment data report

---

## Project Structure (High-Level)

* Backend: Django API and database
* Web Frontend: React-based UI
* Desktop Client: PyQt5 application
* Shared CSV input and reporting logic

---

## Author

**Krish Jain**
B.Tech Computer Science Engineering (AI & ML)
VIT Bhopal
