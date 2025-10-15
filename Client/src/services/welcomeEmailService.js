import axios from "axios";

const API_URL = "http://127.0.0.1:9000/management";

// Create a separate instance for management APIs
const managementInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Add request interceptor for authentication
managementInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle authentication errors
managementInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't logout immediately, just log the error
      console.error("Authentication error in management API:", error);
    }
    return Promise.reject(error);
  }
);

class WelcomeEmailService {
  async sendWelcomeEmail(userData, userType) {
    try {
      const emailContent = this.generateWelcomeEmailContent(userData, userType);

      const emailData = {
        to: userData.email,
        subject: "Welcome to our new solution - Your login credentials",
        content: emailContent,
        userType: userType,
        userData: userData,
      };

      // Try different possible endpoints
      let response;
      try {
        // First try the management email endpoint
        response = await managementInstance.post(
          "/send-welcome-email",
          emailData
        );
      } catch (error) {
        console.log(
          "Management email endpoint failed, trying alternative...",
          error.message
        );
        try {
          // Try a more generic email endpoint
          response = await managementInstance.post("/email/send", emailData);
        } catch (error2) {
          console.log(
            "Generic email endpoint failed, trying notification endpoint...",
            error2.message
          );
          // Try using the notification system
          response = await managementInstance.post(
            "/notifications/send-email",
            emailData
          );
        }
      }

      console.log("Welcome email sent successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error sending welcome email:", error);
      // Don't throw error to avoid breaking the user creation flow
      return {
        success: false,
        message: "Email sending failed but user was created",
      };
    }
  }

  generateWelcomeEmailContent(userData, userType) {
    const userTypeLabels = {
      companyManager: "Company Manager",
      financeManager: "Finance Manager",
      adminAgency: "Agency Administrator",
      agent: "Agent",
    };

    const userTypeLabel = userTypeLabels[userType] || "User";

    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #007bff; margin: 0;">Welcome to our new solution!</h2>
        </div>
        
        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #dee2e6; border-radius: 8px;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            Hello <strong>${userData.fullName}</strong>,
          </p>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            You are now one of the members of our new solution as a <strong>${userTypeLabel}</strong>.
          </p>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h3 style="color: #495057; margin-top: 0;">Your login credentials:</h3>
            <ul style="list-style: none; padding: 0; margin: 0;">
              <li style="margin-bottom: 10px;"><strong>Email:</strong> ${
                userData.email
              }</li>
              <li style="margin-bottom: 10px;"><strong>Temporary password:</strong> ${
                userData.password
              }</li>
              ${
                userData.phoneNumber
                  ? `<li style="margin-bottom: 10px;"><strong>Phone:</strong> ${userData.phoneNumber}</li>`
                  : ""
              }
            </ul>
          </div>
          
          <div style="background-color: #d4edda; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p style="margin: 0; color: #155724; font-weight: bold;">
              ⚠️ Important: Please change your password after the first login, it's recommended!
            </p>
          </div>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            You can now log in to your account and start using our platform.
          </p>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            If you have any questions or need assistance, please don't hesitate to contact us.
          </p>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            Best regards,<br>
            Our solution team
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 14px;">
          <p>This email was sent automatically. Please do not reply.</p>
        </div>
      </div>
    `;
  }
}

export default new WelcomeEmailService();
