import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsPDF } from 'jspdf';

interface InvoiceData {
  payment: any;
  userProfile: any;
  userEmail: string;
}

function generateInvoicePDF(data: InvoiceData): Buffer {
  const { payment, userProfile, userEmail } = data;
  
  // Create new PDF document
  const doc = new jsPDF();
  
  // Colors - All black and white
  const black = '#000000';
  const darkGray = '#333333';
  const gray = '#666666';
  const lightGray = '#999999';
  const veryLightGray = '#f5f5f5';
  
  // Company Details
  const companyDetails = {
    name: 'Direct Studio',
    parent: 'Panchbhai Technologies',
    address1: '102 Royal Residency, Beside Amba Theatre',
    address2: 'Mehdipatnam, Hyderabad',
    address3: 'Telangana, India, 500028',
    email: 'support@directstudio.io'
  };
  
  // Generate invoice number and date
  const invoiceDate = new Date(payment.created_at);
  const invoicePrefix = userProfile?.invoice_prefix || 'INV';
  const invoiceNumber = `${invoicePrefix}-${invoiceDate.getFullYear()}${String(invoiceDate.getMonth() + 1).padStart(2, '0')}${String(invoiceDate.getDate()).padStart(2, '0')}-${payment.id.slice(0, 8).toUpperCase()}`;
  
  // Header Section
  doc.setFillColor(0, 0, 0);
  doc.rect(0, 0, 210, 1, 'F'); // Top border line
  
  // Company Name - Large
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text('DIRECT STUDIO', 20, 20);
  
  // Parent Company
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(gray);
  doc.text(companyDetails.parent, 20, 27);
  
  // Invoice Title - Right aligned
  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text('INVOICE', 190, 20, { align: 'right' });
  
  // Draw separator line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(20, 35, 190, 35);
  
  // Invoice Details Section (Top Right)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(gray);
  doc.text('Invoice Number', 140, 45);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text(invoiceNumber, 140, 50);
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(gray);
  doc.text('Invoice Date', 140, 58);
  doc.setTextColor(black);
  doc.text(invoiceDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }), 140, 63);
  
  doc.setTextColor(gray);
  doc.text('Payment Status', 140, 71);
  doc.setFont('helvetica', 'bold');
  const statusColor = payment.status === 'completed' ? black : gray;
  doc.setTextColor(statusColor);
  doc.text(payment.status.toUpperCase(), 140, 76);
  
  // From Section (Company Details)
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text('FROM', 20, 45);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(darkGray);
  let fromY = 52;
  doc.setFont('helvetica', 'bold');
  doc.text(companyDetails.parent, 20, fromY);
  doc.setFont('helvetica', 'normal');
  fromY += 5;
  doc.text(companyDetails.name, 20, fromY);
  fromY += 5;
  doc.text(companyDetails.email, 20, fromY);
  
  // To Section (Customer Details)
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text('BILL TO', 20, 75);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(darkGray);
  let toY = 82;
  
  // Customer Name
  if (userProfile?.full_name) {
    doc.setFont('helvetica', 'bold');
    doc.text(userProfile.full_name, 20, toY);
    doc.setFont('helvetica', 'normal');
    toY += 5;
  } else {
    doc.text('Customer', 20, toY);
    toY += 5;
  }
  
  // Company Name
  if (userProfile?.company_name) {
    doc.text(userProfile.company_name, 20, toY);
    toY += 5;
  }
  
  // Email
  doc.text(userProfile?.invoice_email || userEmail || 'N/A', 20, toY);
  toY += 5;
  
  // Phone
  if (userProfile?.phone) {
    doc.text(`Phone: ${userProfile.phone}`, 20, toY);
    toY += 5;
  }
  
  // Address
  if (userProfile?.address_line1) {
    doc.text(userProfile.address_line1, 20, toY);
    toY += 5;
    
    if (userProfile.address_line2) {
      doc.text(userProfile.address_line2, 20, toY);
      toY += 5;
    }
    
    const cityStateLine = [
      userProfile.city,
      userProfile.state_province,
      userProfile.postal_code
    ].filter(Boolean).join(', ');
    
    if (cityStateLine) {
      doc.text(cityStateLine, 20, toY);
      toY += 5;
    }
    
    if (userProfile.country) {
      doc.text(userProfile.country, 20, toY);
      toY += 5;
    }
  }
  
  // Tax ID
  if (userProfile?.tax_id) {
    doc.setFont('helvetica', 'bold');
    doc.text(`Tax ID: ${userProfile.tax_id}`, 20, toY);
    doc.setFont('helvetica', 'normal');
    toY += 5;
  }
  
  // GST Number (for Indian customers)
  if (userProfile?.gst_number) {
    doc.setFont('helvetica', 'bold');
    doc.text(`GST: ${userProfile.gst_number}`, 20, toY);
    doc.setFont('helvetica', 'normal');
  }
  
  // Table Section
  const tableTop = Math.max(130, toY + 10);
  
  // Table Header Background
  doc.setFillColor(245, 245, 245);
  doc.rect(20, tableTop, 170, 8, 'F');
  
  // Table Header Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(black);
  doc.text('DESCRIPTION', 22, tableTop + 5.5);
  doc.text('QTY', 130, tableTop + 5.5, { align: 'center' });
  doc.text('UNIT PRICE', 155, tableTop + 5.5, { align: 'center' });
  doc.text('AMOUNT', 188, tableTop + 5.5, { align: 'right' });
  
  // Table Border Top
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(20, tableTop + 8, 190, tableTop + 8);
  
  // Table Content
  doc.setFont('helvetica', 'normal');
  const rowTop = tableTop + 15;
  
  // Description with details
  const description = payment.payment_type === 'project_export' 
    ? `Video Export - Project ${payment.project_hash ? payment.project_hash.slice(0, 8).toUpperCase() : 'N/A'}`
    : payment.payment_type === 'subscription'
    ? 'Subscription - Premium Plan'
    : `Service - ${payment.payment_type?.replace(/_/g, ' ').charAt(0).toUpperCase() + payment.payment_type?.slice(1) || 'Professional Services'}`;
  
  doc.setTextColor(darkGray);
  doc.text(description, 22, rowTop);
  
  // Transaction details below description
  doc.setFontSize(8);
  doc.setTextColor(lightGray);
  doc.text(`Transaction ID: ${payment.payment_id || payment.id}`, 22, rowTop + 4);
  if (payment.order_id) {
    doc.text(`Order ID: ${payment.order_id}`, 22, rowTop + 8);
  }
  
  // Amount formatting
  const currencySymbol = payment.currency === 'INR' ? '₹' : '$';
  const amount = `${currencySymbol}${payment.amount.toFixed(2)}`;
  
  doc.setFontSize(9);
  doc.setTextColor(darkGray);
  doc.text('1', 130, rowTop, { align: 'center' });
  doc.text(amount, 155, rowTop, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(black);
  doc.text(amount, 188, rowTop, { align: 'right' });
  
  // Table Border Bottom
  const tableBottom = rowTop + (payment.order_id ? 12 : 8);
  doc.setDrawColor(220, 220, 220);
  doc.line(20, tableBottom, 190, tableBottom);
  
  // Totals Section
  const totalSectionTop = tableBottom + 8;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(gray);
  
  // Subtotal
  doc.text('Subtotal', 145, totalSectionTop);
  doc.setTextColor(darkGray);
  doc.text(amount, 188, totalSectionTop, { align: 'right' });
  
  // Tax Information
  let totalY = totalSectionTop;
  
  // Total Line
  totalY += 8;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(145, totalY - 2, 190, totalY - 2);
  
  // Total Amount
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(black);
  doc.text(`TOTAL (${payment.currency})`, 145, totalY + 4);
  doc.setFontSize(12);
  doc.text(amount, 188, totalY + 4, { align: 'right' });
  
  // Payment Details Box
  const paymentBoxTop = totalY + 15;
  
  // Box Border
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.setFillColor(250, 250, 250);
  doc.rect(20, paymentBoxTop, 170, 30, 'FD');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(black);
  doc.text('PAYMENT DETAILS', 25, paymentBoxTop + 7);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(gray);
  
  let paymentY = paymentBoxTop + 14;
  
  // Payment Method
  doc.text('Payment Method:', 25, paymentY);
  doc.setTextColor(darkGray);
  doc.text(payment.gateway === 'razorpay' ? 'Razorpay' : payment.gateway || 'Online Payment', 65, paymentY);
  
  // Payment Date
  if (payment.completed_at) {
    paymentY += 5;
    doc.setTextColor(gray);
    doc.text('Payment Date:', 25, paymentY);
    doc.setTextColor(darkGray);
    doc.text(new Date(payment.completed_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }), 65, paymentY);
  }
  
  // Payment Reference
  if (payment.payment_id) {
    paymentY += 5;
    doc.setTextColor(gray);
    doc.text('Reference:', 25, paymentY);
    doc.setTextColor(darkGray);
    doc.text(payment.payment_id, 65, paymentY);
  }
  
  // Footer Section
  const footerTop = 260;
  
  // Footer Separator
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(20, footerTop - 5, 190, footerTop - 5);
  
  // Footer Text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(gray);
  
  // Thank You Message
  doc.setFont('helvetica', 'bold');
  doc.text('Thank you for your business!', 105, footerTop, { align: 'center' });
  
  // Company Address in Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(gray);
  doc.text(companyDetails.name, 105, footerTop + 6, { align: 'center' });
  doc.text(companyDetails.address1, 105, footerTop + 10, { align: 'center' });
  doc.text(`${companyDetails.address2}, ${companyDetails.address3}`, 105, footerTop + 14, { align: 'center' });
  
  // Contact Info
  doc.setFontSize(8);
  doc.text(`Email: ${companyDetails.email}`, 105, footerTop + 20, { align: 'center' });
  
  // GST Note for INR payments
  if (payment.currency === 'INR') {
    doc.setFontSize(7);
    doc.setTextColor(darkGray);
    doc.setFont('helvetica', 'bold');
    doc.text('Note: GST not applicable.', 105, footerTop + 26, { align: 'center' });
    doc.setFont('helvetica', 'normal');
  }
  
  // Legal Notice
  doc.setFontSize(7);
  doc.setTextColor(lightGray);
  doc.text('This is a computer-generated invoice and is valid without signature.', 105, footerTop + 32, { align: 'center' });
  
  // Bottom Border
  doc.setFillColor(0, 0, 0);
  doc.rect(0, 295, 210, 1, 'F');
  
  // Convert to Buffer
  const pdfOutput = doc.output('arraybuffer');
  return Buffer.from(pdfOutput);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: paymentId } = await params;
    
    // Fetch payment details
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('id', paymentId)
      .eq('user_id', user.id)
      .single();

    if (paymentError || !payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    // Fetch user profile for billing information
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Generate PDF invoice
    const pdfBuffer = generateInvoicePDF({
      payment,
      userProfile,
      userEmail: user.email || ''
    });

    // Return PDF response with appropriate headers
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${payment.id.slice(0, 8)}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Error generating invoice:', error);
    return NextResponse.json({ error: 'Failed to generate invoice' }, { status: 500 });
  }
}