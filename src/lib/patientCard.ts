interface PatientCardData {
  patient_id: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  health_problem: string;
  admission_date: string;
  status: string;
  token_number?: number;
}

export function downloadPatientCard(patient: PatientCardData) {
  const cardHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Patient Appointment Card - ${patient.patient_id}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #f0f4f3;
          padding: 20px;
        }
        .card {
          max-width: 400px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%);
          color: white;
          padding: 20px;
          text-align: center;
        }
        .header h1 { font-size: 20px; margin-bottom: 4px; }
        .header p { font-size: 12px; opacity: 0.9; }
        .token-number {
          background: rgba(255,255,255,0.95);
          color: #10b981;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 12px auto 0;
          font-weight: bold;
          font-size: 28px;
        }
        .patient-id {
          font-size: 11px;
          opacity: 0.8;
          margin-top: 8px;
        }
        .content { padding: 20px; }
        .patient-name {
          text-align: center;
          padding-bottom: 16px;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 16px;
        }
        .patient-name h2 { font-size: 22px; color: #1f2937; }
        .patient-name .status {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          margin-top: 8px;
        }
        .status.attended { background: #d1fae5; color: #059669; }
        .status.not_attended { background: #fef3c7; color: #d97706; }
        .details { display: grid; gap: 12px; }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dashed #e5e7eb;
        }
        .detail-row:last-child { border-bottom: none; }
        .label { color: #6b7280; font-size: 13px; }
        .value { color: #1f2937; font-weight: 500; font-size: 14px; text-align: right; }
        .health-problem {
          background: #f9fafb;
          padding: 12px;
          border-radius: 8px;
          margin-top: 16px;
        }
        .health-problem .label { margin-bottom: 6px; display: block; }
        .health-problem .value { text-align: left; }
        .footer {
          text-align: center;
          padding: 16px 20px;
          background: #f9fafb;
          font-size: 11px;
          color: #9ca3af;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>MediCare Hospital</h1>
          <p>Patient Appointment Card</p>
          <div class="token-number">${patient.token_number || '-'}</div>
          <div class="patient-id">${patient.patient_id}</div>
        </div>
        <div class="content">
          <div class="patient-name">
            <h2>${patient.full_name}</h2>
            <span class="status ${patient.status}">${patient.status === 'not_attended' ? 'Not Attended' : 'Attended'}</span>
          </div>
          <div class="details">
            <div class="detail-row">
              <span class="label">Age</span>
              <span class="value">${patient.age} years</span>
            </div>
            <div class="detail-row">
              <span class="label">Gender</span>
              <span class="value">${patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Phone</span>
              <span class="value">${patient.phone}</span>
            </div>
            <div class="detail-row">
              <span class="label">Appointment Date</span>
              <span class="value">${new Date(patient.admission_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
          <div class="health-problem">
            <span class="label">Reason for Visit</span>
            <span class="value">${patient.health_problem}</span>
          </div>
        </div>
        <div class="footer">
          Generated on ${new Date().toLocaleString('en-IN')}
        </div>
      </div>
      <script>window.onload = function() { window.print(); }</script>
    </body>
    </html>
  `;

  const blob = new Blob([cardHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  const printWindow = window.open(url, '_blank', 'width=500,height=700');
  
  if (printWindow) {
    printWindow.onafterprint = () => {
      printWindow.close();
      URL.revokeObjectURL(url);
    };
  }
}
