const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send an email using Resend API
 * @param {Object} options - Email options
 * @param {string} options.email - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.message - Email body (HTML or plain text)
 */
const sendEmail = async (options) => {
  // Resend requires verified domains, so typically you use onboarding@resend.dev for testing 
  // or your own custom domain that you've verified with Resend.
  const fromAddress = process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev';
  const fromName = process.env.EMAIL_FROM_NAME || "Trade Global";
  
  try {
    const data = await resend.emails.send({
      from: `${fromName} <${fromAddress}>`,
      to: [options.email],
      subject: options.subject,
      html: options.message,
    });

    // Handle standard generic errors from Resend
    if (data.error) {
      throw new Error(data.error.message || "Unknown resend error");
    }
    
    console.log(`Email sent successfully to ${options.email} with id: ${data.data?.id}`);
  } catch (error) {
    console.error(`Error sending email with Resend: ${error.message}`);
    throw new Error("Email could not be sent");
  }
};

module.exports = sendEmail;
