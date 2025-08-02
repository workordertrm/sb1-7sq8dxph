import jsPDF from 'jspdf';
import { WorkOrder, Company, User } from '../types';

export const generateWorkOrderPDF = (workOrder: WorkOrder, company: Company | null): string => {
  // Create landscape PDF
  const doc = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.width; // 297mm in landscape
  const pageHeight = doc.internal.pageSize.height; // 210mm in landscape
  const margin = 10;
  let yPosition = margin;

  // Color scheme
  const primaryColor = [41, 128, 185]; // Blue
  const secondaryColor = [52, 73, 94]; // Dark gray
  const accentColor = [231, 76, 60]; // Red


  // Helper function to add text with better formatting
  const addText = (text: string, x: number, y: number, options: {
    fontSize?: number;
    fontStyle?: 'normal' | 'bold';
    color?: number[];
    maxWidth?: number;
    align?: 'left' | 'center' | 'right';
  } = {}) => {
    const {
      fontSize = 8,
      fontStyle = 'normal',
      color = [0, 0, 0],
      maxWidth,
      align = 'left'
    } = options;

    doc.setFontSize(fontSize);
    doc.setFont('helvetica', fontStyle);
    doc.setTextColor(color[0], color[1], color[2]);

    if (maxWidth) {
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y, { align });
      return y + (lines.length * fontSize * 0.25);
    } else {
      doc.text(text, x, y, { align });
      return y + (fontSize * 0.25);
    }
  };

  // Minimal Header with company branding
  if (company) {
    // Company logo and name
    if (company.logo) {
      try {
        // Much smaller logo
        doc.addImage(company.logo, 'PNG', margin, yPosition, 15, 15);
        
        // Company name next to logo
        addText(company.name, margin + 20, yPosition + 8, {
          fontSize: 10,
          fontStyle: 'bold',
          color: primaryColor
        });
        
        // Company details in smaller text
        const companyInfo = `${company.address} | ${company.phone} | ${company.email}`;
        addText(companyInfo, margin + 20, yPosition + 15, {
          fontSize: 6,
          color: secondaryColor,
          maxWidth: pageWidth - margin - 30
        });
      } catch (error) {
        console.error('Error adding logo to PDF:', error);
        // Fallback to text-only header
        addText(company.name, margin, yPosition + 8, {
          fontSize: 10,
          fontStyle: 'bold',
          color: primaryColor
        });
        
        const companyInfo = `${company.address} | ${company.phone} | ${company.email}`;
        addText(companyInfo, margin, yPosition + 15, {
          fontSize: 6,
          color: secondaryColor,
          maxWidth: pageWidth - 2 * margin
        });
      }
    } else {
      // Text-only header when no logo
      addText(company.name, margin, yPosition + 8, {
        fontSize: 10,
        fontStyle: 'bold',
        color: primaryColor
      });
      
      const companyInfo = `${company.address} | ${company.phone} | ${company.email}`;
      addText(companyInfo, margin, yPosition + 15, {
        fontSize: 6,
        color: secondaryColor,
        maxWidth: pageWidth - 2 * margin
      });
    }
    
    yPosition += 22;
  }

  // Work Order Title Section - text only
  // Work Order Number (left side)
  addText(`WORK ORDER #WO-${workOrder.workOrderNumber}`, margin, yPosition + 8, {
    fontSize: 12,
    fontStyle: 'bold',
    color: primaryColor
  });
  
  // Date and Status (right side)
  const dateText = `Date: ${new Date(workOrder.createdAt).toLocaleDateString()}`;
  const statusText = `Status: ${workOrder.status.replace('_', ' ').toUpperCase()}`;
  addText(`${dateText} | ${statusText}`, pageWidth - margin, yPosition + 8, {
    fontSize: 8,
    fontStyle: 'bold',
    color: accentColor,
    align: 'right'
  });
  
  yPosition += 15;

  // Three-column layout for customer, vehicle, and service info
  const columnWidth = (pageWidth - 4 * margin) / 3;
  
  // Customer Information
  addText('CUSTOMER INFORMATION', margin, yPosition + 6, {
    fontSize: 9,
    fontStyle: 'bold',
    color: secondaryColor
  });
  
  let customerY = yPosition + 12;
  addText(`Company: ${workOrder.customer.companyName}`, margin, customerY, {
    fontSize: 7,
    fontStyle: 'bold',
    maxWidth: columnWidth - 6
  });
  customerY += 6;
  addText(`Contact: ${workOrder.customer.authorizedPerson}`, margin, customerY, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });
  customerY += 5;
  addText(`Phone: ${workOrder.customer.contactNumber}`, margin, customerY, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });
  if (workOrder.customer.email) {
    customerY += 5;
    addText(`Email: ${workOrder.customer.email}`, margin, customerY, {
      fontSize: 7,
      maxWidth: columnWidth - 6
    });
  }
  customerY += 5;
  addText(`Vehicle Dropped by: ${workOrder.customer.authorizedPerson}`, margin, customerY, {
  }
  )
  if (workOrder.customer.vehicleDroppedBy) {
    customerY += 5;
    addText(`Vehicle Dropped by: ${workOrder.customer.vehicleDroppedBy}`, margin, customerY, {
      fontSize: 7,
      fontStyle: 'bold',
      color: primaryColor,
      maxWidth: columnWidth - 6
    });
    if (workOrder.customer.vehicleDroppedByContact) {
      customerY += 4;
      addText(`Drop-off Contact: ${workOrder.customer.vehicleDroppedByContact}`, margin, customerY, {
        fontSize: 6,
        color: secondaryColor,
        maxWidth: columnWidth - 6
      });
    }
  }

  // Vehicle Information
  const vehicleX = margin + columnWidth + margin;
  addText('VEHICLE INFORMATION', vehicleX, yPosition + 6, {
    fontSize: 9,
    fontStyle: 'bold',
    color: secondaryColor
  });
  
  let vehicleY = yPosition + 12;
  addText(`VIN: ${workOrder.vehicle.vinNumber}`, vehicleX, vehicleY, {
    fontSize: 7,
    fontStyle: 'bold',
    maxWidth: columnWidth - 6
  });
  vehicleY += 6;
  addText(`Unit #: ${workOrder.vehicle.unitNumber}`, vehicleX, vehicleY, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });
  vehicleY += 5;
  addText(`License: ${workOrder.vehicle.licensePlate}`, vehicleX, vehicleY, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });
  vehicleY += 5;
  addText(`${workOrder.vehicle.readingType === 'odometer' ? 'Odometer' : 'Engine Hours'}: ${workOrder.vehicle.odometerReading}`, vehicleX, vehicleY, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });

  // Service Requested
  const serviceX = vehicleX + columnWidth + margin;
  addText('SERVICE REQUESTED', serviceX, yPosition + 6, {
    fontSize: 9,
    fontStyle: 'bold',
    color: secondaryColor
  });
  
  addText(workOrder.serviceRequested, serviceX, yPosition + 12, {
    fontSize: 7,
    maxWidth: columnWidth - 6
  });
  
  yPosition += 45;

  // Work Details Section - Diagnostic Findings and Repair Story
  const leftColumnWidth = (pageWidth - 3 * margin) / 2;
  const rightColumnWidth = leftColumnWidth;
  const rightColumnX = margin + leftColumnWidth + margin;

  // Left Column - Diagnostic Findings
  addText('DIAGNOSTIC FINDINGS', margin, yPosition + 6, {
    fontSize: 9,
    fontStyle: 'bold',
    color: secondaryColor
  });
  
  const diagnosticText = workOrder.diagnosticFindings || 'No diagnostic findings recorded.';
  addText(diagnosticText, margin, yPosition + 12, {
    fontSize: 7,
    maxWidth: leftColumnWidth - 6
  });

  // Right Column - Repair Story
  addText('WORK PERFORMED', rightColumnX, yPosition + 6, {
    fontSize: 9,
    fontStyle: 'bold',
    color: secondaryColor
  });
  
  const repairText = workOrder.repairStory || 'No repair work recorded.';
  addText(repairText, rightColumnX, yPosition + 12, {
    fontSize: 7,
    maxWidth: rightColumnWidth - 6
  });
  
  yPosition += 35;

  // Parts Used Section - Full Width
  if (workOrder.partsUsed && workOrder.partsUsed.length > 0) {
    addText('PARTS USED', margin, yPosition + 6, {
      fontSize: 9,
      fontStyle: 'bold',
      color: secondaryColor
    });
    yPosition += 10;
    
    // Parts table header
    addText('PART NAME', margin, yPosition + 5, {
      fontSize: 7,
      fontStyle: 'bold',
      color: secondaryColor
    });
    addText('PART NUMBER', margin + 80, yPosition + 5, {
      fontSize: 7,
      fontStyle: 'bold',
      color: secondaryColor
    });
    addText('QTY', margin + 160, yPosition + 5, {
      fontSize: 7,
      fontStyle: 'bold',
      color: secondaryColor
    });
    addText('DESCRIPTION', margin + 180, yPosition + 5, {
      fontSize: 7,
      fontStyle: 'bold',
      color: secondaryColor
    });
    yPosition += 8;
    
    workOrder.partsUsed.slice(0, 3).forEach((part, index) => {
      addText(part.name.substring(0, 25), margin, yPosition + 5, {
        fontSize: 6
      });
      addText(part.partNumber.substring(0, 20), margin + 80, yPosition + 5, {
        fontSize: 6
      });
      addText(part.quantity.toString(), margin + 165, yPosition + 5, {
        fontSize: 6
      });
      addText((part.description || '').substring(0, 30), margin + 180, yPosition + 5, {
        fontSize: 6
      });
      yPosition += 6;
    });
    yPosition += 3;
  }


  // Customer Authorization Section - bottom of page
  const authYPosition = pageHeight - 40;
  
  addText('CUSTOMER AUTHORIZATION & SIGNATURE', margin, authYPosition + 6, {
    fontSize: 10,
    fontStyle: 'bold',
    color: accentColor
  });
  
  let authContentY = authYPosition + 12;
  
  // Customer Approval Signature (if exists)
  if (workOrder.customerSignature) {
    addText('Authorized Person Signature:', margin, authContentY, {
      fontSize: 8,
      fontStyle: 'bold'
    });
    
    addText(`Approved by: ${workOrder.customer.vehicleDroppedBy || workOrder.customer.authorizedPerson}`, margin, authContentY + 5, {
      fontSize: 7
    });
    
    addText(`Date: ${workOrder.customerApprovalDate ? new Date(workOrder.customerApprovalDate).toLocaleDateString() : ''}`, margin + 100, authContentY + 5, {
      fontSize: 7
    });
    
    // Customer signature box
    const custSigX = margin + 180;
    doc.setDrawColor(200, 200, 200);
    doc.rect(custSigX, authContentY - 2, 60, 15);
    
    try {
      doc.addImage(workOrder.customerSignature, 'PNG', custSigX + 2, authContentY, 56, 11);
    } catch (error) {
      addText('Digital Signature', custSigX + 5, authContentY + 6, {
        fontSize: 6,
        color: [100, 100, 100]
      });
    }
    
    addText('Authorized Person Approval', custSigX, authContentY + 17, {
      fontSize: 6,
      color: [100, 100, 100]
    });
    
    authContentY += 22;
  }
  
  // Work Authorization Signature (if exists)
  if (workOrder.signature) {
    // Authorization signature box
    const sigX = pageWidth - margin - 80;
    doc.setDrawColor(200, 200, 200);
    doc.rect(sigX, authContentY - 8, 70, 20);
    
    try {
      doc.addImage(workOrder.signature, 'PNG', sigX + 2, authContentY - 6, 66, 16);
    } catch (error) {
      addText('Digital Signature', sigX + 5, authContentY + 1, {
        fontSize: 7,
        color: [100, 100, 100]
      });
    }
    
    addText('Work Authorization', sigX, authContentY + 17, {
      fontSize: 6,
      color: [100, 100, 100]
    });
  } else {
    // Signature lines for manual signing
    if (!workOrder.customerSignature) {
      addText('Authorized Person Signature:', margin, authContentY, {
        fontSize: 8,
        fontStyle: 'bold'
      });
      
      // Customer signature lines
      doc.setDrawColor(0, 0, 0);
      doc.line(margin, authContentY + 6, margin + 70, authContentY + 6);
      
      authContentY += 15;
    }
    
    // Simple authorization signature line
    doc.setDrawColor(0, 0, 0);
    doc.line(pageWidth - margin - 80, authContentY + 6, pageWidth - margin - 10, authContentY + 6);
    
    addText('Work Authorization', pageWidth - margin - 80, authContentY + 12, {
      fontSize: 6,
      color: [100, 100, 100]
    });
  }

  // Terms and Conditions - compact
  if (company?.termsAndConditions) {
    const termsY = authContentY + 10;
    addText('TERMS & CONDITIONS:', margin, termsY, {
      fontSize: 7,
      fontStyle: 'bold',
      color: [100, 100, 100]
    });
    
    addText(company.termsAndConditions, margin + 50, termsY, {
      fontSize: 6,
      color: [100, 100, 100],
      maxWidth: pageWidth - margin - 60
    });
  }

  return doc.output('datauristring');
};

export const downloadAllWorkOrdersPDFs = async (workOrders: WorkOrder[], company: Company | null, currentUser: User) => {
  // Filter out paid work orders
  const unpaidWorkOrders = workOrders.filter(wo => !wo.isPaid);
  
  if (unpaidWorkOrders.length === 0) {
    console.log('No unpaid work orders to download');
    return;
  }

  // Create a single ZIP-like download experience
  console.log(`Starting batch download of ${unpaidWorkOrders.length} unpaid work orders...`);

  try {
    // Download each work order in rapid succession without delays
    for (let i = 0; i < unpaidWorkOrders.length; i++) {
      const workOrder = unpaidWorkOrders[i];
      
      try {
        // Generate PDF
        const pdfDataUri = generateWorkOrderPDF(workOrder, company);
        
        // Convert data URI to blob
        const byteCharacters = atob(pdfDataUri.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let j = 0; j < byteCharacters.length; j++) {
          byteNumbers[j] = byteCharacters.charCodeAt(j);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        // Use consistent filename format for organized downloads
        const sanitizedCompany = workOrder.customer.companyName.replace(/[^a-zA-Z0-9]/g, '_');
        link.download = `WorkOrder_${workOrder.workOrderNumber}_${sanitizedCompany}.pdf`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        // Minimal delay to prevent browser blocking (reduced from 500ms to 100ms)
        if (i < unpaidWorkOrders.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.error(`Error downloading work order ${workOrder.workOrderNumber}:`, error);
      }
    }
    
    // Silent success - no popup interruption
    console.log(`Successfully downloaded ${unpaidWorkOrders.length} unpaid work order PDFs to Downloads folder`);
    
  } catch (error) {
    console.error('Error during bulk PDF download:', error);
    // Only show error if something goes wrong
    console.error('Some work orders may not have downloaded properly. Check Downloads folder.');
  } finally {
    console.log('Batch download completed');
  }
};

export const downloadTodaysWorkOrders = async (workOrders: WorkOrder[], company: Company | null, currentUser: User) => {
  // Get today's work orders (created today)
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  const todaysUnpaidWorkOrders = workOrders.filter(wo => {
    const createdDate = new Date(wo.createdAt);
    return createdDate >= todayStart && createdDate < todayEnd && !wo.isPaid;
  });
  
  if (todaysUnpaidWorkOrders.length === 0) {
    console.log('No unpaid work orders were created today.');
    return;
  }
  
  await downloadAllWorkOrdersPDFs(todaysUnpaidWorkOrders, company, currentUser);
};