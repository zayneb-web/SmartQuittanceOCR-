import dotenv from "dotenv";
dotenv.config();
import nodemailer from "nodemailer";

// Vérifier que les variables d'environnement sont définies
console.log("Checking environment variables...");
console.log("MAIL_USERNAME:", process.env.MAIL_USERNAME);
console.log("MAIL_PASSWORD:", process.env.MAIL_PASSWORD ? "✓" : "✗");
console.log("MAIL_FROM_ADDRESS:", process.env.MAIL_FROM_ADDRESS);

if (
  !process.env.MAIL_USERNAME ||
  !process.env.MAIL_PASSWORD ||
  !process.env.MAIL_FROM_ADDRESS
) {
  console.error("Variables d'environnement manquantes pour l'email:");
  console.error("MAIL_USERNAME:", process.env.MAIL_USERNAME ? "✓" : "✗");
  console.error("MAIL_PASSWORD:", process.env.MAIL_PASSWORD ? "✓" : "✗");
  console.error(
    "MAIL_FROM_ADDRESS:",
    process.env.MAIL_FROM_ADDRESS ? "✓" : "✗"
  );
}

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT, 10),
  secure: false,
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD.replace(/"/g, ""),
  },
  tls: {
    rejectUnauthorized: false,
  },
});

transporter.verify(function (error, success) {
  if (error) {
    console.error("Erreur de configuration email:", error);
  } else {
    console.log("Connexion au serveur SMTP établie avec succès");
  }
});

export const sendTwoFactorCode = async (email, verificationCode) => {
  if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
    console.error("Configuration email manquante");
    return false;
  }

  const verificationUrl = "http://localhost:3500/auth-two-step-verification";

  const mailOptions = {
    from: process.env.MAIL_FROM_ADDRESS,
    to: email,
    subject: "Code de vérification",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Code de vérification</h1>
        <p>Pour compléter la réinitialisation de votre mot de passe, veuillez utiliser le code de vérification suivant :</p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 4px;">
          <h2 style="color: #4CAF50; margin: 0; font-size: 32px;">${verificationCode}</h2>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background-color: #1976d2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Aller à la vérification</a>
        </div>
        <p style="color: #666;">Ce code expirera dans 5 minutes.</p>
        <p style="color: #666;">Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
      </div>
    `,
  };

  try {
    console.log("Attempting to send two-factor code to:", email);
    console.log("Using configuration:", {
      from: process.env.MAIL_FROM_ADDRESS,
      to: email,
      username: process.env.MAIL_USERNAME,
    });
    const info = await transporter.sendMail(mailOptions);
    console.log("Two-factor code email sent successfully:", info.response);
    return true;
  } catch (error) {
    console.error("Error sending two-factor code email:", error);
    return false;
  }
};

// Function to send user credentials email using the same transporter
export const sendUserCredentialsEmail = async (
  email,
  fullName,
  password,
  role,
  companyName = null,
  agencyName = null
) => {
  if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
    console.error("Configuration email manquante");
    return false;
  }

  const roleLabels = {
    COMPANY_MANAGER: "Company Manager",
    FINANCE_COMPANY_MANAGER: "Finance Manager",
    ADMIN_AGENCY: "Agency Admin",
    AGENT: "Agent",
  };

  const roleLabel = roleLabels[role] || role;
  const organizationName = companyName || agencyName || "the organization";

  const mailOptions = {
    from: process.env.MAIL_FROM_ADDRESS,
    to: email,
    subject: "Welcome to SmartQuittanceOCR Solution - Your Account Credentials",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h1 style="color: #1976d2; margin: 0; text-align: center;">Welcome to SmartQuittanceOCR Solution! 🎉</h1>
        </div>
        
        <div style="background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h2 style="color: #333; margin-top: 0;">Hello ${fullName},</h2>
          
          <p style="color: #555; line-height: 1.6;">
            Your account has been successfully created as a <strong>${roleLabel}</strong> for ${organizationName}.
          </p>
          
          <div style="background-color: #e3f2fd; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #1976d2;">
            <h3 style="color: #1976d2; margin-top: 0;">🔑 Your Login Credentials</h3>
            <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 10px 0;"><strong>Temporary Password:</strong> ${password}</p>
            <p style="margin: 10px 0;"><strong>Role:</strong> ${roleLabel}</p>
            <p style="margin: 10px 0;"><strong>Organization:</strong> ${organizationName}</p>
          </div>
          
          <div style="background-color: #fff3e0; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ff9800;">
            <h3 style="color: #f57c00; margin-top: 0;">⚠️ Important Security Notice</h3>
            <p style="color: #555; margin: 10px 0;">
              For your security, you <strong>must change your password</strong> after your first login.
            </p>
            <p style="color: #555; margin: 10px 0;">
              This temporary password is only valid for your initial access.
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:3500" 
               style="background-color: #1976d2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              🚀 Access Your Account
            </a>
          </div>
          
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4 style="color: #333; margin-top: 0;">📋 Next Steps:</h4>
            <ol style="color: #555; line-height: 1.6;">
              <li>Click the "Access Your Account" button above</li>
              <li>Log in with your email and temporary password</li>
              <li>Navigate to your profile settings</li>
              <li>Change your password to something secure</li>
              <li>Explore your dashboard and features</li>
            </ol>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
            <p style="color: #666; font-size: 14px;">
              If you have any questions or need assistance, please contact our support team.
            </p>
            <p style="color: #666; font-size: 14px;">
              Welcome aboard! We're excited to have you as part of our team.
            </p>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
          <p>This is an automated message from Abshore. Please do not reply to this email.</p>
        </div>
      </div>
    `,
  };

  try {
    console.log("Attempting to send user credentials email to:", email);
    console.log("Using configuration:", {
      from: process.env.MAIL_FROM_ADDRESS,
      to: email,
      username: process.env.MAIL_USERNAME,
    });
    const info = await transporter.sendMail(mailOptions);
    console.log("User credentials email sent successfully:", info.response);
    return true;
  } catch (error) {
    console.error("Error sending user credentials email:", error);
    return false;
  }
};
