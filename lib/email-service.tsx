// Email service for sending notifications
// In production, integrate with SendGrid, AWS SES, Resend, or similar

interface EmailTemplate {
  to: string
  subject: string
  html: string
  text: string
}

// Generate welcome email for new customers
export const generateWelcomeEmail = (
  customerName: string,
  cardType: string,
  cardNumber: string,
  email: string,
  password: string,
): EmailTemplate => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #217aa9, #1a5f82); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
        .credentials { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb; }
        .card-info { background: #baa631; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        .btn { display: inline-block; background: #217aa9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Asian Buddha Hotel</h1>
          <p>Your Privilege Card is Ready!</p>
        </div>
        <div class="content">
          <p>Dear <strong>${customerName}</strong>,</p>
          <p>Congratulations! Your <strong>${cardType}</strong> Privilege Card has been successfully activated.</p>
          
          <div class="card-info">
            <h2 style="margin: 0;">${cardType.toUpperCase()} CARD</h2>
            <p style="font-size: 24px; font-family: monospace; margin: 10px 0;">${cardNumber}</p>
          </div>
          
          <div class="credentials">
            <h3>Your Login Credentials</h3>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p style="color: #dc2626; font-size: 14px;">⚠️ Please change your password after your first login.</p>
          </div>
          
          <p>You can now access your privilege card portal to:</p>
          <ul>
            <li>View your card details and privileges</li>
            <li>Track privilege usage</li>
            <li>Receive notifications about your card</li>
          </ul>
          
          <p style="text-align: center; margin-top: 30px;">
            <a href="#" class="btn">Access Your Portal</a>
          </p>
        </div>
        <div class="footer">
          <p>Asian Buddha Hotel & Spa</p>
          <p>Thank you for choosing us for your hospitality needs.</p>
        </div>
      </div>
    </body>
    </html>
  `

  const text = `
Welcome to Asian Buddha Hotel!

Dear ${customerName},

Congratulations! Your ${cardType} Privilege Card has been successfully activated.

Card Number: ${cardNumber}

Login Credentials:
Email: ${email}
Password: ${password}

Please change your password after your first login.

Thank you for choosing Asian Buddha Hotel & Spa.
  `

  return {
    to: email,
    subject: `Welcome to Asian Buddha Hotel - Your ${cardType} Card is Ready!`,
    html,
    text,
  }
}

// Generate card on hold notification email
export const generateCardOnHoldEmail = (customerName: string, cardNumber: string, email: string): EmailTemplate => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Card Status Update</h1>
        </div>
        <div class="content">
          <p>Dear <strong>${customerName}</strong>,</p>
          <p>Your privilege card <strong>${cardNumber}</strong> has been placed on hold.</p>
          <p>During this period, you will not be able to use your card privileges.</p>
          <p>If you have any questions, please contact our front desk.</p>
        </div>
        <div class="footer">
          <p>Asian Buddha Hotel & Spa</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    to: email,
    subject: "Asian Buddha Hotel - Card On Hold Notice",
    html,
    text: `Dear ${customerName}, Your privilege card ${cardNumber} has been placed on hold. Please contact our front desk for more information.`,
  }
}

// Generate card reactivated notification email
export const generateCardReactivatedEmail = (
  customerName: string,
  cardNumber: string,
  email: string,
): EmailTemplate => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Card Reactivated!</h1>
        </div>
        <div class="content">
          <p>Dear <strong>${customerName}</strong>,</p>
          <p>Great news! Your privilege card <strong>${cardNumber}</strong> has been reactivated.</p>
          <p>You can now continue enjoying all your card privileges.</p>
          <p>Thank you for your patience.</p>
        </div>
        <div class="footer">
          <p>Asian Buddha Hotel & Spa</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    to: email,
    subject: "Asian Buddha Hotel - Card Reactivated!",
    html,
    text: `Dear ${customerName}, Your privilege card ${cardNumber} has been reactivated. You can now continue enjoying your privileges.`,
  }
}

// Generate expiry reminder email
export const generateExpiryReminderEmail = (
  customerName: string,
  cardNumber: string,
  email: string,
  daysRemaining: number,
): EmailTemplate => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
        .alert { background: #fef2f2; border: 1px solid #fecaca; padding: 20px; border-radius: 8px; text-align: center; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Card Expiry Reminder</h1>
        </div>
        <div class="content">
          <p>Dear <strong>${customerName}</strong>,</p>
          
          <div class="alert">
            <p style="font-size: 24px; color: #dc2626; margin: 0;"><strong>${daysRemaining} Days</strong></p>
            <p>until your card expires</p>
          </div>
          
          <p>Your privilege card <strong>${cardNumber}</strong> will expire soon.</p>
          <p>To continue enjoying your benefits, please visit our hotel to renew your card.</p>
        </div>
        <div class="footer">
          <p>Asian Buddha Hotel & Spa</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    to: email,
    subject: `Asian Buddha Hotel - Card Expiring in ${daysRemaining} Days`,
    html,
    text: `Dear ${customerName}, Your privilege card ${cardNumber} will expire in ${daysRemaining} days. Please visit us to renew your card.`,
  }
}

// Send email via API
export const sendEmail = async (template: EmailTemplate): Promise<boolean> => {
  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(template),
    })
    return response.ok
  } catch (error) {
    console.error("Failed to send email:", error)
    return false
  }
}
