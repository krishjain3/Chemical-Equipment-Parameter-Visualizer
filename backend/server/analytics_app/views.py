# views.py

import pandas as pd
import io
from datetime import datetime

from django.http import HttpResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response

from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
    PageBreak,
    Image,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import base64

from .models import Dataset


@api_view(['POST'])
def upload_csv(request):
    file = request.FILES.get('file')

    if not file:
        return Response({"error": "No file uploaded"}, status=400)

    try:
        df = pd.read_csv(file)
    except Exception:
        return Response({"error": "Invalid CSV file"}, status=400)

    # ✅ IMPORTANT: match CSV headers
    required_columns = ['Equipment Name', 'Flowrate', 'Pressure', 'Temperature', 'Type']
    for col in required_columns:
        if col not in df.columns:
            return Response(
                {"error": f"Missing required column: {col}"},
                status=400
            )

    # =====================
    # SUMMARY DATA
    # =====================
    total = len(df)
    avg_flowrate = df['Flowrate'].mean()
    avg_pressure = df['Pressure'].mean()
    avg_temperature = df['Temperature'].mean()
    type_distribution = df['Type'].value_counts().to_dict()

    # =====================
    # 🔥 DETAILED ROW DATA (THIS FIXES REPORT PAGE)
    # =====================
    equipment_data = []
    for _, row in df.iterrows():
        equipment_data.append({
            "equipment_name": row['Equipment Name'],
            "type": row['Type'],
            "flowrate": float(row['Flowrate']),
            "pressure": float(row['Pressure']),
            "temperature": float(row['Temperature']),
        })

    # =====================
    # SAVE DATASET
    # =====================
    Dataset.objects.create(
        file_name=file.name,
        total_equipment=total,
        avg_flowrate=avg_flowrate,
        avg_pressure=avg_pressure,
        avg_temperature=avg_temperature
    )

    if Dataset.objects.count() > 5:
        Dataset.objects.order_by('uploaded_at').first().delete()

    # =====================
    # FINAL RESPONSE
    # =====================
    return Response({
        "total_equipment": total,
        "avg_flowrate": round(avg_flowrate, 2),
        "avg_pressure": round(avg_pressure, 2),
        "avg_temperature": round(avg_temperature, 2),
        "type_distribution": type_distribution,
        "equipment_data": equipment_data   # ✅ REQUIRED FOR TABLE
    })



# =====================================================
# UPLOAD HISTORY (SAFE – DOES NOT AFFECT FRONTEND)
# =====================================================
@api_view(['GET'])
def upload_history(request):
    datasets = Dataset.objects.order_by('-uploaded_at')[:5]

    history = []
    for data in datasets:
        history.append({
            "file_name": data.file_name,
            "uploaded_at": data.uploaded_at.strftime("%Y-%m-%d %H:%M:%S"),
            "total_equipment": data.total_equipment,
            "avg_flowrate": round(data.avg_flowrate, 2),
            "avg_pressure": round(data.avg_pressure, 2),
            "avg_temperature": round(data.avg_temperature, 2),
        })

    return Response(history)


# =====================================================
# ADVANCED PDF REPORT (UNCHANGED)
# =====================================================
@api_view(['POST'])
def generate_pdf_report(request):
    try:
        data = request.data
        result = data.get('result', {})
        options = data.get('options', {})

        buffer = io.BytesIO()

        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=0.5*inch,
            leftMargin=0.5*inch,
            topMargin=0.5*inch,
            bottomMargin=0.5*inch
        )

        elements = []
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Title'],
            fontSize=24,
            textColor=colors.HexColor('#1e293b'),
            spaceAfter=12,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )

        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading1'],
            fontSize=16,
            textColor=colors.HexColor('#3b82f6'),
            spaceAfter=12,
            spaceBefore=16,
            fontName='Helvetica-Bold'
        )

        normal_style = ParagraphStyle(
            'CustomNormal',
            parent=styles['Normal'],
            fontSize=11,
            textColor=colors.HexColor('#475569'),
            spaceAfter=8
        )

        elements.append(Paragraph("Chemical Equipment Analysis Report", title_style))

        elements.append(
            Paragraph(
                f"<font size=10 color='#64748b'>Generated on: {datetime.now().strftime('%B %d, %Y at %H:%M')}</font>",
                ParagraphStyle('DateStyle', parent=normal_style, alignment=TA_CENTER)
            )
        )

        elements.append(Spacer(1, 0.3*inch))

        elements.append(Paragraph("Executive Summary", heading_style))

        summary_data = [
            ['Metric', 'Value'],
            ['Total Equipment', str(result.get('total_equipment', 'N/A'))],
            ['Average Flowrate', str(result.get('avg_flowrate', 'N/A'))],
            ['Average Pressure', str(result.get('avg_pressure', 'N/A'))],
            ['Average Temperature', str(result.get('avg_temperature', 'N/A'))],
        ]

        summary_table = Table(summary_data, colWidths=[3*inch, 3*inch])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3b82f6')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#e2e8f0')),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ]))

        elements.append(summary_table)

        doc.build(elements)

        pdf = buffer.getvalue()
        buffer.close()

        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = (
            f'attachment; filename="equipment_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pdf"'
        )
        response.write(pdf)
        return response

    except Exception as e:
        return Response({'error': str(e)}, status=500)
    
@api_view(['POST'])
def generate_equipment_pdf(request):
    try:
        data = request.data
        equipment_data = data.get("equipment_data", [])

        if not equipment_data:
            return Response({"error": "No equipment data"}, status=400)

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)

        elements = []
        styles = getSampleStyleSheet()

        # Title
        elements.append(
            Paragraph(
                "Detailed Equipment Report",
                ParagraphStyle(
                    "title",
                    fontSize=20,
                    alignment=TA_CENTER,
                    spaceAfter=20,
                ),
            )
        )

        # Table data
        table_data = [
            ["#", "Equipment Name", "Type", "Flowrate", "Pressure", "Temperature"]
        ]

        for idx, item in enumerate(equipment_data, start=1):
            table_data.append([
                idx,
                item["equipment_name"],
                item["type"],
                item["flowrate"],
                item["pressure"],
                item["temperature"],
            ])

        table = Table(table_data, repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#8b5cf6")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 1, colors.lightgrey),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("FONT", (0, 0), (-1, 0), "Helvetica-Bold"),
        ]))

        elements.append(table)
        doc.build(elements)

        pdf = buffer.getvalue()
        buffer.close()

        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = "attachment; filename=equipment_report.pdf"
        response.write(pdf)
        return response

    except Exception as e:
        return Response({"error": str(e)}, status=500)
